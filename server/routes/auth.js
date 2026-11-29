const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const dataStore = require('../services/dataStore');
const auth = require('../middleware/auth');
const { getJwtSecret } = require('../utils/jwtSecret');

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id, role: 'supplier' }, getJwtSecret(), { expiresIn: '30d' });

function serializeSupplier(supplier) {
  return {
    id: supplier._id,
    _id: supplier._id,
    name: supplier.name,
    email: supplier.email,
    phone: supplier.phone,
    address: supplier.address,
    businessName: supplier.businessName,
    isMachineOpen: supplier.isMachineOpen,
    currentServingToken: supplier.currentServingToken || 0,
    lastIssuedToken: supplier.lastIssuedToken || 0,
    maxCapacityKgPerHour: supplier.maxCapacityKgPerHour || 50,
    grindingRates: supplier.grindingRates,
    cleaningChargePerKg: supplier.cleaningChargePerKg,
  };
}

// @route   POST /api/auth/register
// @desc    Register Chakki mill owner
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Owner name is required'),
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
    body('address').trim().notEmpty().withMessage('Mill address is required'),
    body('businessName').trim().notEmpty().withMessage('Chakki business name is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
      }

      const { name, email, password, phone, address, businessName } = req.body;
      const existing = await dataStore.findSupplierByEmail(email);
      if (existing) {
        return res.status(400).json({ message: 'A mill account with this email already exists' });
      }

      const supplier = await dataStore.createSupplier({
        name,
        email,
        password,
        phone,
        address,
        businessName,
      });

      const token = generateToken(supplier._id);
      res.status(201).json({ token, supplier: serializeSupplier(supplier) });
    } catch (error) {
      console.error('Mill owner registration error:', error);
      res.status(500).json({ message: 'Registration failed' });
    }
  }
);

// @route   POST /api/auth/login
// @desc    Login Chakki mill owner
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Please enter a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
      }

      const { email, password } = req.body;
      const supplier = await dataStore.findSupplierByEmail(email);
      if (!supplier) {
        return res.status(400).json({ message: 'Invalid email or password' });
      }

      const isMatch =
        typeof supplier.comparePassword === 'function'
          ? await supplier.comparePassword(password)
          : await bcrypt.compare(password, supplier.password);

      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid email or password' });
      }

      const token = generateToken(supplier._id);
      res.json({ token, supplier: serializeSupplier(supplier) });
    } catch (error) {
      console.error('Mill owner login error:', error);
      res.status(500).json({ message: 'Login failed' });
    }
  }
);

// @route   GET /api/auth/me
// @desc    Get current logged-in Chakki mill owner
router.get('/me', auth, async (req, res) => {
  res.json({ supplier: serializeSupplier(req.supplier) });
});

module.exports = router;
