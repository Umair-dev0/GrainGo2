const jwt = require('jsonwebtoken');
const dataStore = require('../services/dataStore');
const { getJwtSecret } = require('../utils/jwtSecret');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (decoded.role && decoded.role !== 'supplier') {
      return res.status(403).json({ message: 'Mill owner authorization required' });
    }

    const supplier = await dataStore.findSupplierById(decoded.id, false);
    if (!supplier) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.supplier = supplier;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token is not valid' });
  }
};

module.exports = auth;
