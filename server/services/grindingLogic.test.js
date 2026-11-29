const test = require('node:test');
const assert = require('node:assert/strict');
const {
  parseSlotDurationHours,
  calculateGrindingPrice,
  calculateReadymadePrice,
  computeSlotAvailability,
  estimateWaitMinutes,
  computeNextSubscriptionDate,
  formatToken,
  getStartingGrindingRate,
} = require('./grindingLogic');

test('parseSlotDurationHours parses AM/PM intervals accurately', () => {
  assert.equal(parseSlotDurationHours('08:00 AM - 10:00 AM'), 2);
  assert.equal(parseSlotDurationHours('10:00 AM - 01:00 PM'), 3);
  assert.equal(parseSlotDurationHours('04:00 PM - 06:00 PM'), 2);
  assert.equal(parseSlotDurationHours('invalid'), 2);
});

test('calculateGrindingPrice computes base, cleaning, and delivery accurately', () => {
  const res = calculateGrindingPrice({
    grainType: 'Wheat',
    approxWeightKg: 10,
    needsCleaning: true,
    serviceMode: 'HOME_PICKUP_DELIVERY',
    grindingRates: { wheat: 6, jowar: 8, makka: 8, bajra: 8, multigrain: 10 },
    cleaningChargePerKg: 2,
    pickupDeliveryCharge: 30,
  });
  assert.equal(res.ratePerKg, 6);
  assert.equal(res.baseAmount, 60);
  assert.equal(res.cleaningAmount, 20);
  assert.equal(res.deliveryAmount, 30);
  assert.equal(res.totalAmount, 110);
});

test('calculateGrindingPrice charges 0 cleaning and 0 delivery for self drop without cleaning', () => {
  const res = calculateGrindingPrice({
    grainType: 'Jowar',
    approxWeightKg: 5,
    needsCleaning: false,
    serviceMode: 'SELF_DROP_PICKUP',
    grindingRates: { wheat: 6, jowar: 8 },
    cleaningChargePerKg: 2,
    pickupDeliveryCharge: 30,
  });
  assert.equal(res.baseAmount, 40);
  assert.equal(res.cleaningAmount, 0);
  assert.equal(res.deliveryAmount, 0);
  assert.equal(res.totalAmount, 40);
});

test('calculateReadymadePrice applies free delivery above 400 and charges below', () => {
  const small = calculateReadymadePrice({
    items: [{ productId: 'p1', name: 'Wheat Atta', grainType: 'Wheat', packSizeKg: 5, quantity: 1, unitPrice: 240 }],
    deliveryCharge: 25,
  });
  assert.equal(small.baseAmount, 240);
  assert.equal(small.deliveryAmount, 25);
  assert.equal(small.totalAmount, 265);

  const large = calculateReadymadePrice({
    items: [{ productId: 'p2', name: 'Sharbati Atta', grainType: 'Wheat', packSizeKg: 10, quantity: 1, unitPrice: 460 }],
    deliveryCharge: 25,
  });
  assert.equal(large.baseAmount, 460);
  assert.equal(large.deliveryAmount, 0);
  assert.equal(large.totalAmount, 460);
});

test('computeSlotAvailability calculates remaining kg and excludes cancelled orders', () => {
  const slots = computeSlotAvailability({
    availableSlots: ['08:00 AM - 10:00 AM', '10:00 AM - 12:00 PM'],
    maxCapacityKgPerHour: 40, // 80kg per 2-hour slot
    slotDateStr: '2026-11-29',
    existingOrders: [
      { orderType: 'CUSTOM_GRINDING', status: 'TOKEN_BOOKED', slotDate: '2026-11-29T00:00:00.000Z', slotTime: '08:00 AM - 10:00 AM', approxWeightKg: 30 },
      { orderType: 'CUSTOM_GRINDING', status: 'CANCELLED', slotDate: '2026-11-29T00:00:00.000Z', slotTime: '08:00 AM - 10:00 AM', approxWeightKg: 50 },
      { orderType: 'CUSTOM_GRINDING', status: 'GRINDING_IN_PROGRESS', slotDate: '2026-11-29T00:00:00.000Z', slotTime: '10:00 AM - 12:00 PM', approxWeightKg: 80 },
    ],
  });

  assert.equal(slots[0].slotCapacityKg, 80);
  assert.equal(slots[0].bookedKg, 30);
  assert.equal(slots[0].remainingKg, 50);
  assert.equal(slots[0].isAvailable, true);

  assert.equal(slots[1].bookedKg, 80);
  assert.equal(slots[1].remainingKg, 0);
  assert.equal(slots[1].isAvailable, false);
});

test('estimateWaitMinutes and formatToken return deterministic values', () => {
  assert.equal(estimateWaitMinutes({ currentServingToken: 4, targetToken: 7, maxCapacityKgPerHour: 50, avgOrderKg: 10 }), 36);
  assert.equal(estimateWaitMinutes({ currentServingToken: 4, targetToken: 4, maxCapacityKgPerHour: 50 }), 0);
  assert.equal(formatToken(4), '#04');
  assert.equal(formatToken(12), '#12');
});

test('computeNextSubscriptionDate advances by one month and clamps day', () => {
  const next = computeNextSubscriptionDate(new Date('2026-01-31T00:00:00Z'), 31);
  assert.equal(next.toISOString().slice(0, 10), '2026-02-28');
});

test('getStartingGrindingRate finds lowest positive rate', () => {
  assert.equal(getStartingGrindingRate({ wheat: 5, jowar: 8, makka: 7 }), 5);
});
