const express = require('express');
const { body, validationResult } = require('express-validator');
const dataStore = require('../services/dataStore');
const supplierAuth = require('../middleware/auth');
const customerAuth = require('../middleware/customerAuth');
const {
  VALID_GRAINS,
  VALID_TEXTURES,
  VALID_SERVICE_MODES,
  VALID_ORDER_STATUSES,
  calculateGrindingPrice,
  calculateReadymadePrice,
  computeSlotAvailability,
  computeNextSubscriptionDate,
} = require('../services/grindingLogic');

const router = express.Router();

// @route   POST /api/orders/customer
// @desc    Customer places a CUSTOM_GRINDING reservation or READYMADE_ATTA order
// @access  Private (Customer)
router.post(
  '/customer',
  [
    customerAuth,
    body('supplierId').notEmpty().withMessage('Chakki supplierId is required'),
    body('orderType')
      .isIn(['CUSTOM_GRINDING', 'READYMADE_ATTA'])
      .withMessage('orderType must be CUSTOM_GRINDING or READYMADE_ATTA'),
    body('paymentMethod').optional().isIn(['cash', 'upi', 'card']),
    body('notes').optional().isString().isLength({ max: 300 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
      }

      const { supplierId, orderType, paymentMethod = 'upi', notes = '', deliveryAddress } = req.body;
      const customer = await dataStore.findCustomerById(req.customer._id, false);
      if (!customer) {
        return res.status(401).json({ message: 'Customer not found' });
      }

      const supplier = await dataStore.findSupplierById(supplierId, false);
      if (!supplier) {
        return res.status(404).json({ message: 'Chakki mill not found' });
      }

      if (!supplier.isMachineOpen) {
        return res.status(400).json({ message: 'This Chakki is currently closed. Please try another open mill.' });
      }

      const resolvedAddress = (deliveryAddress && String(deliveryAddress).trim()) || customer.address;

      // Link customer to supplier history
      await dataStore.linkCustomerToSupplier(customer._id, supplier._id);

      if (orderType === 'CUSTOM_GRINDING') {
        const {
          grainType,
          approxWeightKg,
          grindingTexture,
          needsCleaning = false,
          slotDate,
          slotTime,
          serviceMode = 'SELF_DROP_PICKUP',
        } = req.body;

        if (!VALID_GRAINS.includes(grainType)) {
          return res.status(400).json({ message: 'Select a valid grain type' });
        }
        const weight = Number(approxWeightKg);
        if (!Number.isFinite(weight) || weight < 1 || weight > 200) {
          return res.status(400).json({ message: 'Weight must be between 1 kg and 200 kg' });
        }
        if (!VALID_TEXTURES.includes(grindingTexture)) {
          return res.status(400).json({ message: 'Select a valid grinding texture' });
        }
        if (!VALID_SERVICE_MODES.includes(serviceMode)) {
          return res.status(400).json({ message: 'Select a valid service mode' });
        }
        if (!slotTime || !(supplier.availableSlots || []).includes(slotTime)) {
          return res.status(400).json({ message: 'Please choose an available grinding time slot' });
        }

        const dateStr = slotDate ? String(slotDate).slice(0, 10) : new Date().toISOString().slice(0, 10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
          return res.status(400).json({ message: 'Invalid slot date' });
        }

        // Check real-time slot capacity to prevent overbooking
        const existingOrders = await dataStore.findOrders({
          supplier: supplier._id,
          orderType: 'CUSTOM_GRINDING',
        });
        const availability = computeSlotAvailability({
          availableSlots: supplier.availableSlots || [],
          maxCapacityKgPerHour: supplier.maxCapacityKgPerHour || 50,
          existingOrders,
          slotDateStr: dateStr,
        });
        const chosenSlot = availability.find((s) => s.slotTime === slotTime);
        if (!chosenSlot || chosenSlot.remainingKg < weight) {
          return res.status(400).json({
            message: `Selected slot only has ${chosenSlot ? chosenSlot.remainingKg : 0} kg remaining capacity. Please choose another time slot.`,
          });
        }

        const pricing = calculateGrindingPrice({
          grainType,
          approxWeightKg: weight,
          needsCleaning: Boolean(needsCleaning),
          serviceMode,
          grindingRates: supplier.grindingRates,
          cleaningChargePerKg: supplier.cleaningChargePerKg,
          pickupDeliveryCharge: supplier.pickupDeliveryCharge,
        });

        // Auto-assign daily sequential tokenNumber for this supplier
        const tokenNumber = await dataStore.issueNextDailyToken(supplier._id, dateStr);

        const order = await dataStore.createOrder({
          customer: customer._id,
          supplier: supplier._id,
          orderType: 'CUSTOM_GRINDING',
          grainType,
          approxWeightKg: weight,
          grindingTexture,
          needsCleaning: Boolean(needsCleaning),
          slotDate: `${dateStr}T00:00:00.000Z`,
          slotTime,
          tokenNumber,
          serviceMode,
          pickupDeliveryCharge: pricing.deliveryAmount,
          items: [],
          isMonthlySubscription: false,
          subscriptionActive: false,
          status: 'TOKEN_BOOKED',
          priceBreakdown: {
            baseAmount: pricing.baseAmount,
            cleaningAmount: pricing.cleaningAmount,
            deliveryAmount: pricing.deliveryAmount,
            totalAmount: pricing.totalAmount,
          },
          deliveryAddress: resolvedAddress,
          paymentMethod,
          notes: String(notes || '').trim(),
        });

        await dataStore.createPayment({
          order: order._id,
          customer: customer._id,
          supplier: supplier._id,
          amount: pricing.totalAmount,
          amountPaid: paymentMethod === 'upi' ? pricing.totalAmount : 0,
          paymentMethod,
          paymentType: 'grinding',
          notes: `Token #${String(tokenNumber).padStart(2, '0')} · ${grainType} ${weight}kg (${grindingTexture})`,
        });

        return res.status(201).json(order);
      }

      // Mode 2: READYMADE_ATTA
      const { items = [], isMonthlySubscription = false, subscriptionDayOfMonth } = req.body;
      if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: 'Add at least one readymade atta pack to your order' });
      }

      const catalog = supplier.readymadeProducts || [];
      const validatedItems = [];
      for (const reqItem of items) {
        const product = catalog.find((p) => String(p._id) === String(reqItem.productId));
        if (!product) {
          return res.status(400).json({ message: 'One of the selected atta packs is no longer available' });
        }
        if (!product.inStock) {
          return res.status(400).json({ message: `${product.name} (${product.packSizeKg}kg) is currently out of stock` });
        }
        const qty = parseInt(reqItem.quantity, 10);
        if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
          return res.status(400).json({ message: 'Pack quantity must be between 1 and 50' });
        }
        validatedItems.push({
          productId: String(product._id),
          name: product.name,
          grainType: product.grainType,
          packSizeKg: product.packSizeKg,
          quantity: qty,
          unitPrice: product.price,
        });
      }

      const pricing = calculateReadymadePrice({
        items: validatedItems,
        deliveryCharge: supplier.pickupDeliveryCharge || 25,
      });

      const subEnabled = Boolean(isMonthlySubscription);
      const subDay = subEnabled
        ? Math.min(28, Math.max(1, Number(subscriptionDayOfMonth || new Date().getDate())))
        : undefined;
      const nextSubDate = subEnabled
        ? computeNextSubscriptionDate(new Date(), subDay).toISOString()
        : undefined;

      const order = await dataStore.createOrder({
        customer: customer._id,
        supplier: supplier._id,
        orderType: 'READYMADE_ATTA',
        items: validatedItems,
        isMonthlySubscription: subEnabled,
        subscriptionActive: subEnabled,
        subscriptionDayOfMonth: subDay,
        nextSubscriptionDate: nextSubDate,
        status: 'TOKEN_BOOKED',
        priceBreakdown: {
          baseAmount: pricing.baseAmount,
          cleaningAmount: 0,
          deliveryAmount: pricing.deliveryAmount,
          totalAmount: pricing.totalAmount,
        },
        deliveryAddress: resolvedAddress,
        paymentMethod,
        notes: String(notes || '').trim(),
      });

      await dataStore.createPayment({
        order: order._id,
        customer: customer._id,
        supplier: supplier._id,
        amount: pricing.totalAmount,
        amountPaid: paymentMethod === 'upi' ? pricing.totalAmount : 0,
        paymentMethod,
        paymentType: subEnabled ? 'subscription' : 'readymade_atta',
        notes: validatedItems.map((i) => `${i.name} ${i.packSizeKg}kg x${i.quantity}`).join(', '),
      });

      return res.status(201).json(order);
    } catch (error) {
      console.error('Place order error:', error);
      return res.status(500).json({ message: 'Failed to place order' });
    }
  }
);

// @route   GET /api/orders/customer
// @desc    Customer views own grinding reservations and readymade atta orders
// @access  Private (Customer)
router.get('/customer', customerAuth, async (req, res) => {
  try {
    const orders = await dataStore.findOrders(
      { customer: req.customer._id },
      { sortBy: 'createdAt', sortDir: -1 }
    );
    res.json({ orders, total: orders.length });
  } catch (error) {
    console.error('Get customer orders error:', error);
    res.status(500).json({ message: 'Failed to load your orders' });
  }
});

// @route   POST /api/orders/customer/:id/cancel
// @desc    Customer cancels an active order before grinding starts
// @access  Private (Customer)
router.post('/customer/:id/cancel', customerAuth, async (req, res) => {
  try {
    const order = await dataStore.findOrderById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const orderCustId = order.customer?._id || order.customer;
    if (String(orderCustId) !== String(req.customer._id)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (!['TOKEN_BOOKED', 'GRAIN_RECEIVED'].includes(order.status)) {
      return res.status(400).json({ message: 'Order can only be cancelled before grinding begins' });
    }

    const updated = await dataStore.updateOrder(order._id, {
      status: 'CANCELLED',
      subscriptionActive: false,
    });
    res.json(updated);
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ message: 'Failed to cancel order' });
  }
});

// @route   PATCH /api/orders/customer/:id/subscription
// @desc    Customer pauses/resumes or cancels a monthly readymade atta subscription
// @access  Private (Customer)
router.patch('/customer/:id/subscription', customerAuth, async (req, res) => {
  try {
    const order = await dataStore.findOrderById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    const orderCustId = order.customer?._id || order.customer;
    if (String(orderCustId) !== String(req.customer._id)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    if (order.orderType !== 'READYMADE_ATTA' || !order.isMonthlySubscription) {
      return res.status(400).json({ message: 'This order is not a monthly subscription' });
    }

    const nextActive =
      typeof req.body.subscriptionActive === 'boolean'
        ? req.body.subscriptionActive
        : !order.subscriptionActive;

    const updated = await dataStore.updateOrder(order._id, {
      subscriptionActive: nextActive,
      nextSubscriptionDate: nextActive
        ? computeNextSubscriptionDate(new Date(), order.subscriptionDayOfMonth).toISOString()
        : order.nextSubscriptionDate,
    });
    res.json(updated);
  } catch (error) {
    console.error('Toggle subscription error:', error);
    res.status(500).json({ message: 'Failed to update subscription' });
  }
});

// @route   POST /api/orders/customer/:id/reorder
// @desc    Quick reorder an existing READYMADE_ATTA order
// @access  Private (Customer)
router.post('/customer/:id/reorder', customerAuth, async (req, res) => {
  try {
    const prev = await dataStore.findOrderById(req.params.id);
    if (!prev) return res.status(404).json({ message: 'Original order not found' });

    const prevCustId = prev.customer?._id || prev.customer;
    if (String(prevCustId) !== String(req.customer._id)) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (prev.orderType !== 'READYMADE_ATTA' || !prev.items?.length) {
      return res.status(400).json({ message: 'Quick reorder is only available for readymade atta orders' });
    }

    const supplierId = prev.supplier?._id || prev.supplier;
    const supplier = await dataStore.findSupplierById(supplierId, false);
    if (!supplier || !supplier.isMachineOpen) {
      return res.status(400).json({ message: 'This Chakki is currently closed' });
    }

    const pricing = calculateReadymadePrice({
      items: prev.items,
      deliveryCharge: supplier.pickupDeliveryCharge || 25,
    });

    const newOrder = await dataStore.createOrder({
      customer: req.customer._id,
      supplier: supplier._id,
      orderType: 'READYMADE_ATTA',
      items: prev.items,
      isMonthlySubscription: false,
      subscriptionActive: false,
      status: 'TOKEN_BOOKED',
      priceBreakdown: {
        baseAmount: pricing.baseAmount,
        cleaningAmount: 0,
        deliveryAmount: pricing.deliveryAmount,
        totalAmount: pricing.totalAmount,
      },
      deliveryAddress: prev.deliveryAddress || req.customer.address,
      paymentMethod: prev.paymentMethod || 'upi',
      notes: 'Quick reorder',
    });

    res.status(201).json(newOrder);
  } catch (error) {
    console.error('Reorder error:', error);
    res.status(500).json({ message: 'Failed to place quick reorder' });
  }
});

// @route   GET /api/orders
// @desc    Mill owner views grinding queue & readymade atta orders
// @access  Private (Supplier)
router.get('/', supplierAuth, async (req, res) => {
  try {
    const { orderType, status } = req.query;
    const filter = { supplier: req.supplier._id };
    if (orderType && ['CUSTOM_GRINDING', 'READYMADE_ATTA'].includes(orderType)) {
      filter.orderType = orderType;
    }
    if (status && status !== 'all') {
      filter.status = status;
    }

    const sortBy = orderType === 'CUSTOM_GRINDING' ? 'tokenNumber' : 'createdAt';
    const sortDir = orderType === 'CUSTOM_GRINDING' ? 1 : -1;

    const orders = await dataStore.findOrders(filter, { sortBy, sortDir });
    res.json({
      orders,
      total: orders.length,
      currentServingToken: req.supplier.currentServingToken || 0,
      lastIssuedToken: req.supplier.lastIssuedToken || 0,
    });
  } catch (error) {
    console.error('Get supplier orders error:', error);
    res.status(500).json({ message: 'Failed to load orders' });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Mill owner updates order status and optionally advances live serving token
// @access  Private (Supplier)
router.put(
  '/:id/status',
  [
    supplierAuth,
    body('status').isIn(VALID_ORDER_STATUSES).withMessage('Invalid order status'),
    body('advanceToken').optional().isBoolean(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
      }

      const existing = await dataStore.findOrderById(req.params.id);
      if (!existing) return res.status(404).json({ message: 'Order not found' });

      const orderSupId = existing.supplier?._id || existing.supplier;
      if (String(orderSupId) !== String(req.supplier._id)) {
        return res.status(403).json({ message: 'Not authorized to update this order' });
      }

      const { status, advanceToken } = req.body;
      let updatedSupplier = req.supplier;

      // Sync live serving token when starting grinding or marking ready/advancing
      if (existing.orderType === 'CUSTOM_GRINDING' && existing.tokenNumber) {
        if (status === 'GRINDING_IN_PROGRESS') {
          updatedSupplier = await dataStore.updateSupplier(req.supplier._id, {
            currentServingToken: existing.tokenNumber,
          });
        } else if (advanceToken || status === 'READY') {
          const nextServing = Math.min(
            Math.max(req.supplier.lastIssuedToken || existing.tokenNumber, existing.tokenNumber),
            Math.max(req.supplier.currentServingToken || 0, existing.tokenNumber) +
              (advanceToken ? 1 : 0)
          );
          // Find next active grinding token if advancing
          const allGrinding = await dataStore.findOrders(
            { supplier: req.supplier._id, orderType: 'CUSTOM_GRINDING' },
            { sortBy: 'tokenNumber', sortDir: 1 }
          );
          const nextQueued = allGrinding.find(
            (o) =>
              String(o._id) !== String(existing._id) &&
              ['TOKEN_BOOKED', 'GRAIN_RECEIVED', 'GRINDING_IN_PROGRESS'].includes(o.status) &&
              (o.tokenNumber || 0) > (existing.tokenNumber || 0)
          );
          const resolvedToken = nextQueued
            ? nextQueued.tokenNumber
            : Math.max(req.supplier.currentServingToken || 0, existing.tokenNumber);
          updatedSupplier = await dataStore.updateSupplier(req.supplier._id, {
            currentServingToken: resolvedToken || nextServing,
          });
        }
      }

      const updatedOrder = await dataStore.updateOrder(existing._id, { status });

      res.json({
        order: updatedOrder,
        currentServingToken: updatedSupplier.currentServingToken,
        lastIssuedToken: updatedSupplier.lastIssuedToken,
      });
    } catch (error) {
      console.error('Update order status error:', error);
      res.status(500).json({ message: 'Failed to update order status' });
    }
  }
);

// @route   POST /api/orders/advance-token
// @desc    Mill owner manually advances currentServingToken
// @access  Private (Supplier)
router.post('/advance-token', supplierAuth, async (req, res) => {
  try {
    const requestedToken = req.body.tokenNumber;
    const current = req.supplier.currentServingToken || 0;
    const nextToken =
      requestedToken !== undefined
        ? Math.max(0, parseInt(requestedToken, 10))
        : current + 1;

    const updated = await dataStore.updateSupplier(req.supplier._id, {
      currentServingToken: nextToken,
      lastIssuedToken: Math.max(req.supplier.lastIssuedToken || 0, nextToken),
    });

    res.json({
      currentServingToken: updated.currentServingToken,
      lastIssuedToken: updated.lastIssuedToken,
    });
  } catch (error) {
    console.error('Advance token error:', error);
    res.status(500).json({ message: 'Failed to advance token' });
  }
});

module.exports = router;
