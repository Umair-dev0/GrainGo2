const express = require('express');
const dataStore = require('../services/dataStore');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/payments
// @desc    Get Chakki payments ledger
// @access  Private (Supplier)
router.get('/', auth, async (req, res) => {
  try {
    const payments = await dataStore.findPayments(req.supplier._id);
    const totalCollected = payments.reduce((sum, p) => sum + Number(p.amountPaid || 0), 0);
    const totalPending = payments.reduce(
      (sum, p) => sum + Math.max(0, Number(p.amount || 0) - Number(p.amountPaid || 0)),
      0
    );
    res.json({ payments, total: payments.length, totalCollected, totalPending });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ message: 'Failed to load payments' });
  }
});

// @route   PUT /api/payments/:id/collect
// @desc    Mark a pending grinding or atta payment as collected
// @access  Private (Supplier)
router.put('/:id/collect', auth, async (req, res) => {
  try {
    const updated = await dataStore.markPaymentPaid(req.params.id, req.supplier._id);
    if (!updated) return res.status(404).json({ message: 'Payment record not found' });
    res.json(updated);
  } catch (error) {
    console.error('Collect payment error:', error);
    res.status(500).json({ message: 'Failed to mark payment collected' });
  }
});

module.exports = router;
