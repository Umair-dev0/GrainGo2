const express = require('express');
const dataStore = require('../services/dataStore');
const { computeSlotAvailability, estimateWaitMinutes } = require('../services/grindingLogic');

const router = express.Router();

// @route   GET /api/slots/:supplierId?date=YYYY-MM-DD
// @desc    Check real-time grinding slot availability based on maxCapacityKgPerHour
// @access  Public
router.get('/:supplierId', async (req, res) => {
  try {
    const { supplierId } = req.params;
    const requestedDate = req.query.date
      ? String(req.query.date).slice(0, 10)
      : new Date().toISOString().slice(0, 10);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
      return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD.' });
    }

    const supplier = await dataStore.findSupplierById(supplierId, false);
    if (!supplier) {
      return res.status(404).json({ message: 'Chakki mill not found' });
    }

    const supplierOrders = await dataStore.findOrders({
      supplier: supplier._id,
      orderType: 'CUSTOM_GRINDING',
    });

    const slots = computeSlotAvailability({
      availableSlots: supplier.availableSlots || [],
      maxCapacityKgPerHour: supplier.maxCapacityKgPerHour || 50,
      existingOrders: supplierOrders,
      slotDateStr: requestedDate,
    });

    const tokensPending = Math.max(
      0,
      (supplier.lastIssuedToken || 0) - (supplier.currentServingToken || 0)
    );
    const estimatedWaitMinutes = estimateWaitMinutes({
      currentServingToken: supplier.currentServingToken || 0,
      targetToken: (supplier.lastIssuedToken || 0) + 1,
      maxCapacityKgPerHour: supplier.maxCapacityKgPerHour || 50,
    });

    res.json({
      supplierId: supplier._id,
      businessName: supplier.businessName,
      date: requestedDate,
      isMachineOpen: supplier.isMachineOpen,
      maxCapacityKgPerHour: supplier.maxCapacityKgPerHour,
      currentServingToken: supplier.currentServingToken || 0,
      lastIssuedToken: supplier.lastIssuedToken || 0,
      tokensPending,
      estimatedWaitMinutes,
      slots,
    });
  } catch (error) {
    console.error('Get slots availability error:', error);
    res.status(500).json({ message: 'Failed to load slot availability' });
  }
});

module.exports = router;
