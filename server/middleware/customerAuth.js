const jwt = require('jsonwebtoken');
const dataStore = require('../services/dataStore');
const { getJwtSecret } = require('../utils/jwtSecret');

const customerAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({
        message: 'No token, authorization denied',
        errorCode: 'NO_TOKEN',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, getJwtSecret());
    } catch {
      return res.status(401).json({
        message: 'Token is not valid or expired',
        errorCode: 'INVALID_TOKEN',
      });
    }

    const customer = await dataStore.findCustomerById(decoded.id, false);
    if (!customer) {
      return res.status(401).json({
        message: 'Customer account not found',
        errorCode: 'CUSTOMER_NOT_FOUND',
      });
    }

    if (customer.isActive === false) {
      return res.status(401).json({
        message: 'Customer account is inactive',
        errorCode: 'ACCOUNT_INACTIVE',
      });
    }

    req.customer = customer;
    next();
  } catch (error) {
    console.error('Customer auth middleware error:', error);
    return res.status(500).json({ message: 'Authentication failed' });
  }
};

module.exports = customerAuth;
