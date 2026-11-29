const express = require('express');
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const dataStore = require('../services/dataStore');
const { VALID_GRAINS } = require('../services/grindingLogic');

const router = express.Router();

// @route   GET /api/supplier-settings
// @desc    Get current Chakki machine owner settings & catalog
// @access  Private (Supplier)
router.get('/', auth, async (req, res) => {
  try {
    const supplier = await dataStore.findSupplierById(req.supplier._id, false);
    if (!supplier) return res.status(404).json({ message: 'Mill profile not found' });

    res.json({
      businessName: supplier.businessName,
      address: supplier.address,
      phone: supplier.phone,
      isMachineOpen: supplier.isMachineOpen,
      currentServingToken: supplier.currentServingToken || 0,
      lastIssuedToken: supplier.lastIssuedToken || 0,
      maxCapacityKgPerHour: supplier.maxCapacityKgPerHour || 50,
      grindingRates: supplier.grindingRates || {
        wheat: 6,
        jowar: 8,
        makka: 8,
        bajra: 8,
        multigrain: 10,
      },
      cleaningChargePerKg: supplier.cleaningChargePerKg ?? 0,
      pickupDeliveryCharge: supplier.pickupDeliveryCharge ?? 30,
      availableSlots: supplier.availableSlots || [],
      readymadeProducts: supplier.readymadeProducts || [],
    });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ message: 'Failed to load settings' });
  }
});

// @route   PUT /api/supplier-settings/machine
// @desc    Update machine open/closed status and hourly capacity
// @access  Private (Supplier)
router.put(
  '/machine',
  [
    auth,
    body('isMachineOpen').optional().isBoolean(),
    body('maxCapacityKgPerHour').optional().isFloat({ min: 5, max: 500 }),
    body('pickupDeliveryCharge').optional().isFloat({ min: 0, max: 500 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }
    const update = {};
    if (req.body.isMachineOpen !== undefined) update.isMachineOpen = Boolean(req.body.isMachineOpen);
    if (req.body.maxCapacityKgPerHour !== undefined) {
      update.maxCapacityKgPerHour = Number(req.body.maxCapacityKgPerHour);
    }
    if (req.body.pickupDeliveryCharge !== undefined) {
      update.pickupDeliveryCharge = Number(req.body.pickupDeliveryCharge);
    }

    const updated = await dataStore.updateSupplier(req.supplier._id, update);
    res.json({
      isMachineOpen: updated.isMachineOpen,
      maxCapacityKgPerHour: updated.maxCapacityKgPerHour,
      pickupDeliveryCharge: updated.pickupDeliveryCharge,
    });
  }
);

// @route   PUT /api/supplier-settings/rates
// @desc    Update per-kg grinding rates and cleaning charge
// @access  Private (Supplier)
router.put(
  '/rates',
  [
    auth,
    body('grindingRates.wheat').isFloat({ min: 0 }),
    body('grindingRates.jowar').isFloat({ min: 0 }),
    body('grindingRates.makka').isFloat({ min: 0 }),
    body('grindingRates.bajra').isFloat({ min: 0 }),
    body('grindingRates.multigrain').isFloat({ min: 0 }),
    body('cleaningChargePerKg').isFloat({ min: 0 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Please enter valid non-negative rates', errors: errors.array() });
    }
    const { grindingRates, cleaningChargePerKg } = req.body;
    const updated = await dataStore.updateSupplier(req.supplier._id, {
      grindingRates: {
        wheat: Number(grindingRates.wheat),
        jowar: Number(grindingRates.jowar),
        makka: Number(grindingRates.makka),
        bajra: Number(grindingRates.bajra),
        multigrain: Number(grindingRates.multigrain),
      },
      cleaningChargePerKg: Number(cleaningChargePerKg),
    });

    res.json({
      grindingRates: updated.grindingRates,
      cleaningChargePerKg: updated.cleaningChargePerKg,
    });
  }
);

// @route   PUT /api/supplier-settings/slots
// @desc    Update available grinding time slots
// @access  Private (Supplier)
router.put(
  '/slots',
  [
    auth,
    body('availableSlots').isArray({ min: 1 }).withMessage('At least one time slot is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }
    const cleaned = req.body.availableSlots
      .map((s) => String(s).trim())
      .filter((s) => s.length > 0);
    if (cleaned.length === 0) {
      return res.status(400).json({ message: 'At least one valid time slot is required' });
    }
    const updated = await dataStore.updateSupplier(req.supplier._id, { availableSlots: cleaned });
    res.json({ availableSlots: updated.availableSlots });
  }
);

// @route   POST /api/supplier-settings/products
// @desc    Add a new readymade atta pack to catalog
// @access  Private (Supplier)
router.post(
  '/products',
  [
    auth,
    body('name').trim().notEmpty().withMessage('Product name is required'),
    body('grainType').isIn(VALID_GRAINS).withMessage('Valid grain type is required'),
    body('packSizeKg').isIn([5, 10, 25]).withMessage('Pack size must be 5, 10, or 25 kg'),
    body('price').isFloat({ min: 1 }).withMessage('Price must be greater than 0'),
    body('inStock').optional().isBoolean(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }
    const supplier = await dataStore.findSupplierById(req.supplier._id, false);
    const newProduct = {
      _id: dataStore.makeId(),
      name: req.body.name.trim(),
      grainType: req.body.grainType,
      packSizeKg: Number(req.body.packSizeKg),
      price: Number(req.body.price),
      inStock: req.body.inStock !== undefined ? Boolean(req.body.inStock) : true,
    };
    const nextProducts = [...(supplier.readymadeProducts || []), newProduct];
    const updated = await dataStore.updateSupplier(req.supplier._id, { readymadeProducts: nextProducts });
    res.status(201).json({ readymadeProducts: updated.readymadeProducts, product: newProduct });
  }
);

// @route   PUT /api/supplier-settings/products/:productId
// @desc    Update readymade atta product price, details, or stock status
// @access  Private (Supplier)
router.put(
  '/products/:productId',
  [
    auth,
    body('name').optional().trim().notEmpty(),
    body('grainType').optional().isIn(VALID_GRAINS),
    body('packSizeKg').optional().isIn([5, 10, 25]),
    body('price').optional().isFloat({ min: 1 }),
    body('inStock').optional().isBoolean(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }
    const supplier = await dataStore.findSupplierById(req.supplier._id, false);
    const products = (supplier.readymadeProducts || []).map((p) => ({ ...p }));
    const idx = products.findIndex((p) => String(p._id) === String(req.params.productId));
    if (idx === -1) return res.status(404).json({ message: 'Product not found' });

    if (req.body.name !== undefined) products[idx].name = req.body.name.trim();
    if (req.body.grainType !== undefined) products[idx].grainType = req.body.grainType;
    if (req.body.packSizeKg !== undefined) products[idx].packSizeKg = Number(req.body.packSizeKg);
    if (req.body.price !== undefined) products[idx].price = Number(req.body.price);
    if (req.body.inStock !== undefined) products[idx].inStock = Boolean(req.body.inStock);

    const updated = await dataStore.updateSupplier(req.supplier._id, { readymadeProducts: products });
    res.json({ readymadeProducts: updated.readymadeProducts, product: products[idx] });
  }
);

// @route   DELETE /api/supplier-settings/products/:productId
// @desc    Delete a readymade atta product from catalog
// @access  Private (Supplier)
router.delete('/products/:productId', auth, async (req, res) => {
  const supplier = await dataStore.findSupplierById(req.supplier._id, false);
  const nextProducts = (supplier.readymadeProducts || []).filter(
    (p) => String(p._id) !== String(req.params.productId)
  );
  const updated = await dataStore.updateSupplier(req.supplier._id, { readymadeProducts: nextProducts });
  res.json({ readymadeProducts: updated.readymadeProducts });
});

module.exports = router;
