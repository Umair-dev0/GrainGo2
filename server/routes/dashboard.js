const express = require('express');
const dataStore = require('../services/dataStore');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/dashboard/stats
// @desc    Get Chakki mill owner operational statistics & live queue summary
// @access  Private (Supplier)
router.get('/stats', auth, async (req, res) => {
  try {
    const supplier = await dataStore.findSupplierById(req.supplier._id, false);
    const allOrders = await dataStore.findOrders({ supplier: req.supplier._id });
    const customers = await dataStore.findCustomersForSupplier(req.supplier._id);
    const payments = await dataStore.findPayments(req.supplier._id);

    const grindingOrders = allOrders
      .filter((o) => o.orderType === 'CUSTOM_GRINDING')
      .sort((a, b) => (a.tokenNumber || 999) - (b.tokenNumber || 999));
    const readymadeOrders = allOrders.filter((o) => o.orderType === 'READYMADE_ATTA');

    const activeQueue = grindingOrders.filter((o) =>
      ['TOKEN_BOOKED', 'GRAIN_RECEIVED', 'GRINDING_IN_PROGRESS', 'READY'].includes(o.status)
    );
    const totalKgBooked = grindingOrders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + Number(o.approxWeightKg || 0), 0);

    const activeSubscriptions = readymadeOrders.filter(
      (o) => o.isMonthlySubscription && o.subscriptionActive
    ).length;

    const totalRevenue = allOrders
      .filter((o) => o.status !== 'CANCELLED')
      .reduce((sum, o) => sum + Number(o.priceBreakdown?.totalAmount || 0), 0);

    const pendingPayments = payments
      .filter((p) => p.status === 'pending')
      .reduce((sum, p) => sum + Math.max(0, Number(p.amount || 0) - Number(p.amountPaid || 0)), 0);

    res.json({
      machine: {
        businessName: supplier.businessName,
        isMachineOpen: supplier.isMachineOpen,
        currentServingToken: supplier.currentServingToken || 0,
        lastIssuedToken: supplier.lastIssuedToken || 0,
        maxCapacityKgPerHour: supplier.maxCapacityKgPerHour || 50,
      },
      overview: {
        totalCustomers: customers.length,
        activeTokensCount: activeQueue.length,
        totalKgBooked,
        readymadeOrdersCount: readymadeOrders.length,
        activeSubscriptions,
        totalRevenue,
        pendingPayments,
      },
      grindingQueue: grindingOrders,
      readymadeOrders,
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Failed to load dashboard statistics' });
  }
});

module.exports = router;
