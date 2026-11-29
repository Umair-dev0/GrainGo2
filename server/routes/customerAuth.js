const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const dataStore = require('../services/dataStore');
const customerAuth = require('../middleware/customerAuth');
const { getJwtSecret } = require('../utils/jwtSecret');
const { estimateWaitMinutes, getStartingGrindingRate } = require('../services/grindingLogic');

const router = express.Router();

const generateToken = (customerId) =>
  jwt.sign({ id: customerId, role: 'customer' }, getJwtSecret(), { expiresIn: '30d' });

function serializeCustomer(c) {
  return {
    id: c._id,
    _id: c._id,
    name: c.name,
    phone: c.phone,
    email: c.email || '',
    address: c.address,
    customerType: c.customerType || 'home',
  };
}

// @route   POST /api/customer-auth/register
// @desc    Register a new household/shop customer
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('phone').trim().isLength({ min: 8, max: 15 }).withMessage('Valid phone number is required'),
    body('pin').isLength({ min: 4, max: 6 }).withMessage('PIN must be 4-6 digits'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('customerType').optional().isIn(['home', 'shop', 'office']),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
      }

      const { name, phone, pin, address, customerType = 'home', email = '' } = req.body;
      const existing = await dataStore.findCustomerByPhone(phone);
      if (existing) {
        return res.status(400).json({ message: 'Phone number is already registered' });
      }

      const customer = await dataStore.createCustomer({
        name,
        phone,
        pin,
        address,
        email,
        customerType,
        suppliers: [],
      });

      const token = generateToken(customer._id);
      res.status(201).json({ token, customer: serializeCustomer(customer) });
    } catch (error) {
      console.error('Customer register error:', error);
      res.status(500).json({ message: 'Registration failed' });
    }
  }
);

// @route   POST /api/customer-auth/login
// @desc    Login customer with Phone + PIN
router.post(
  '/login',
  [
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
    body('pin').notEmpty().withMessage('PIN is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
      }

      const { phone, pin } = req.body;
      const customer = await dataStore.findCustomerByPhone(phone);
      if (!customer || !customer.pin) {
        return res.status(400).json({ message: 'Invalid phone number or PIN' });
      }

      const isMatch = await bcrypt.compare(String(pin), customer.pin);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid phone number or PIN' });
      }

      const token = generateToken(customer._id);
      res.json({ token, customer: serializeCustomer(customer) });
    } catch (error) {
      console.error('Customer login error:', error);
      res.status(500).json({ message: 'Login failed' });
    }
  }
);

// @route   GET /api/customer-auth/me
// @desc    Get current logged-in customer profile
router.get('/me', customerAuth, async (req, res) => {
  res.json(serializeCustomer(req.customer));
});

// @route   GET /api/customer-auth/suppliers
// @desc    Discover all nearby Chakki mills (public browsing enabled)
router.get('/suppliers', async (req, res) => {
  try {
    const suppliers = await dataStore.findSuppliers({});
    const enriched = suppliers.map((s) => {
      const inStockProducts = (s.readymadeProducts || []).filter((p) => p.inStock);
      const waitMins = s.isMachineOpen
        ? estimateWaitMinutes({
            currentServingToken: s.currentServingToken || 0,
            targetToken: (s.lastIssuedToken || 0) + 1,
            maxCapacityKgPerHour: s.maxCapacityKgPerHour || 50,
          })
        : 0;
      return {
        ...s,
        startingRatePerKg: getStartingGrindingRate(s.grindingRates),
        hasReadymadeAtta: inStockProducts.length > 0,
        readymadeCount: inStockProducts.length,
        estimatedWaitMinutes: waitMins,
      };
    });
    res.json(enriched);
  } catch (error) {
    console.error('Get nearby chakkis error:', error);
    res.status(500).json({ message: 'Failed to load nearby Chakkis' });
  }
});

// @route   GET /api/customer-auth/suppliers/:id
// @desc    Get single Chakki profile with reviews and readymade catalog
router.get('/suppliers/:id', async (req, res) => {
  try {
    const supplier = await dataStore.findSupplierById(req.params.id, false);
    if (!supplier) return res.status(404).json({ message: 'Chakki mill not found' });

    const reviews = await dataStore.findReviewsBySupplier(supplier._id);
    const waitMins = supplier.isMachineOpen
      ? estimateWaitMinutes({
          currentServingToken: supplier.currentServingToken || 0,
          targetToken: (supplier.lastIssuedToken || 0) + 1,
          maxCapacityKgPerHour: supplier.maxCapacityKgPerHour || 50,
        })
      : 0;

    res.json({
      ...supplier,
      startingRatePerKg: getStartingGrindingRate(supplier.grindingRates),
      hasReadymadeAtta: (supplier.readymadeProducts || []).some((p) => p.inStock),
      estimatedWaitMinutes: waitMins,
      reviews,
    });
  } catch (error) {
    console.error('Get single chakki error:', error);
    res.status(500).json({ message: 'Failed to load Chakki details' });
  }
});

module.exports = router;
