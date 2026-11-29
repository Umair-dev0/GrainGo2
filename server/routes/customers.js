const express = require('express');
const { body, validationResult } = require('express-validator');
const dataStore = require('../services/dataStore');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/customers
// @desc    Get all customers linked to this Chakki mill
// @access  Private (Supplier)
router.get('/', auth, async (req, res) => {
  try {
    const search = req.query.search ? String(req.query.search) : '';
    const customers = await dataStore.findCustomersForSupplier(req.supplier._id, search);
    res.json({ customers, total: customers.length });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ message: 'Failed to load customers' });
  }
});

// @route   GET /api/customers/:id
// @desc    Get customer profile and order history for this Chakki mill
// @access  Private (Supplier)
router.get('/:id', auth, async (req, res) => {
  try {
    const customer = await dataStore.findCustomerById(req.params.id, false);
    if (!customer) return res.status(404).json({ message: 'Customer not found' });

    const orders = await dataStore.findOrders({
      customer: customer._id,
      supplier: req.supplier._id,
    });

    const totalSpent = orders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + Number(o.priceBreakdown?.totalAmount || 0), 0);

    res.json({
      customer,
      orders,
      summary: {
        totalOrders: orders.length,
        grindingOrders: orders.filter((o) => o.orderType === 'CUSTOM_GRINDING').length,
        readymadeOrders: orders.filter((o) => o.orderType === 'READYMADE_ATTA').length,
        totalSpent,
      },
    });
  } catch (error) {
    console.error('Get single customer error:', error);
    res.status(500).json({ message: 'Failed to load customer details' });
  }
});

// @route   POST /api/customers
// @desc    Add a walk-in household or shop customer to this Chakki
// @access  Private (Supplier)
router.post(
  '/',
  [
    auth,
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('phone').trim().isLength({ min: 8, max: 15 }).withMessage('Valid phone is required'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('customerType').optional().isIn(['home', 'shop', 'office']),
    body('pin').optional().isLength({ min: 4, max: 6 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
      }

      const { name, phone, address, customerType = 'home', pin = '1234', notes = '' } = req.body;
      const existing = await dataStore.findCustomerByPhone(phone);
      if (existing) {
        await dataStore.linkCustomerToSupplier(existing._id, req.supplier._id);
        return res.status(200).json({ customer: existing, message: 'Existing customer linked to your Chakki' });
      }

      const customer = await dataStore.createCustomer({
        name,
        phone,
        address,
        customerType,
        pin,
        notes,
        suppliers: [req.supplier._id],
      });
      res.status(201).json({ customer });
    } catch (error) {
      console.error('Add customer error:', error);
      res.status(500).json({ message: 'Failed to add customer' });
    }
  }
);

module.exports = router;
