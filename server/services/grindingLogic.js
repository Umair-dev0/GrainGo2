/**
 * Pure domain logic for GrainGo — Chakki Atta & Grain Grinding Reservation Platform.
 * Decoupled from Express & Mongoose so every calculation is deterministic and unit-tested.
 */

const GRAIN_RATE_KEY = {
  Wheat: 'wheat',
  Jowar: 'jowar',
  Makka: 'makka',
  Bajra: 'bajra',
  Multigrain: 'multigrain',
};

const VALID_GRAINS = ['Wheat', 'Jowar', 'Makka', 'Bajra', 'Multigrain'];
const VALID_TEXTURES = ['Fine (Baarik)', 'Medium', 'Coarse (Mota)'];
const VALID_SERVICE_MODES = ['SELF_DROP_PICKUP', 'HOME_PICKUP_DELIVERY'];
const VALID_ORDER_STATUSES = [
  'TOKEN_BOOKED',
  'GRAIN_RECEIVED',
  'GRINDING_IN_PROGRESS',
  'READY',
  'OUT_FOR_DELIVERY',
  'COMPLETED',
  'CANCELLED',
];

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

/**
 * Parse a time slot label like "08:00 AM - 10:00 AM" into duration in hours.
 * Defaults to 2 hours if parsing fails.
 */
function parseSlotDurationHours(slotLabel) {
  if (typeof slotLabel !== 'string' || !slotLabel.includes('-')) return 2;
  const parts = slotLabel.split('-').map((p) => p.trim());
  if (parts.length !== 2) return 2;

  const toMinutes = (str) => {
    const match = str.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) return null;
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const period = match[3].toUpperCase();
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    return hours * 60 + minutes;
  };

  const start = toMinutes(parts[0]);
  const end = toMinutes(parts[1]);
  if (start === null || end === null || end <= start) return 2;
  return Math.max(0.5, (end - start) / 60);
}

/**
 * Calculate itemized price breakdown for a CUSTOM_GRINDING order.
 */
function calculateGrindingPrice({
  grainType,
  approxWeightKg,
  needsCleaning = false,
  serviceMode = 'SELF_DROP_PICKUP',
  grindingRates = {},
  cleaningChargePerKg = 0,
  pickupDeliveryCharge = 30,
}) {
  const weight = Number(approxWeightKg);
  if (!Number.isFinite(weight) || weight <= 0) {
    throw new Error('approxWeightKg must be greater than 0');
  }
  const rateKey = GRAIN_RATE_KEY[grainType];
  if (!rateKey) {
    throw new Error(`Unsupported grain type: ${grainType}`);
  }
  const ratePerKg = Number(grindingRates[rateKey] ?? 6);
  const baseAmount = roundMoney(weight * ratePerKg);
  const cleaningAmount = needsCleaning
    ? roundMoney(weight * Number(cleaningChargePerKg || 0))
    : 0;
  const deliveryAmount =
    serviceMode === 'HOME_PICKUP_DELIVERY'
      ? roundMoney(Number(pickupDeliveryCharge || 0))
      : 0;
  const totalAmount = roundMoney(baseAmount + cleaningAmount + deliveryAmount);

  return {
    ratePerKg,
    baseAmount,
    cleaningAmount,
    deliveryAmount,
    totalAmount,
  };
}

/**
 * Calculate itemized price breakdown for a READYMADE_ATTA order.
 */
function calculateReadymadePrice({ items = [], deliveryCharge = 0 }) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('At least one readymade atta item is required');
  }
  let baseAmount = 0;
  let totalWeightKg = 0;

  for (const item of items) {
    const qty = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);
    const packKg = Number(item.packSizeKg || 0);
    if (!Number.isFinite(qty) || qty < 1) {
      throw new Error('Item quantity must be at least 1');
    }
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw new Error('Item unitPrice must be >= 0');
    }
    baseAmount += qty * unitPrice;
    totalWeightKg += qty * packKg;
  }

  baseAmount = roundMoney(baseAmount);
  // Free home delivery for orders >= ₹400, otherwise nominal deliveryCharge
  const deliveryAmount = baseAmount >= 400 ? 0 : roundMoney(Number(deliveryCharge || 0));
  const totalAmount = roundMoney(baseAmount + deliveryAmount);

  return {
    totalWeightKg,
    baseAmount,
    cleaningAmount: 0,
    deliveryAmount,
    totalAmount,
  };
}

/**
 * Compute real-time slot capacity availability for a supplier on a given date (YYYY-MM-DD).
 */
function computeSlotAvailability({
  availableSlots = [],
  maxCapacityKgPerHour = 50,
  existingOrders = [],
  slotDateStr,
}) {
  const normalizedTarget = String(slotDateStr || '').slice(0, 10);

  return availableSlots.map((slotTime) => {
    const durationHours = parseSlotDurationHours(slotTime);
    const slotCapacityKg = Math.round(Number(maxCapacityKgPerHour || 50) * durationHours);

    const matchingOrders = existingOrders.filter((ord) => {
      if (ord.orderType !== 'CUSTOM_GRINDING') return false;
      if (ord.status === 'CANCELLED') return false;
      if (ord.slotTime !== slotTime) return false;
      const ordDateStr = new Date(ord.slotDate).toISOString().slice(0, 10);
      return ordDateStr === normalizedTarget;
    });

    const bookedKg = matchingOrders.reduce(
      (sum, ord) => sum + Number(ord.approxWeightKg || 0),
      0
    );
    const remainingKg = Math.max(0, slotCapacityKg - bookedKg);
    const utilizationPct = slotCapacityKg > 0
      ? Math.min(100, Math.round((bookedKg / slotCapacityKg) * 100))
      : 100;

    return {
      slotTime,
      durationHours,
      slotCapacityKg,
      bookedKg,
      remainingKg,
      bookedOrdersCount: matchingOrders.length,
      utilizationPct,
      isAvailable: remainingKg >= 1,
    };
  });
}

/**
 * Estimate live wait time in minutes based on tokens ahead in the queue.
 */
function estimateWaitMinutes({
  currentServingToken = 0,
  targetToken = 0,
  maxCapacityKgPerHour = 50,
  avgOrderKg = 10,
}) {
  const tokensAhead = Math.max(0, Number(targetToken) - Number(currentServingToken));
  if (tokensAhead === 0) return 0;
  const capacity = Math.max(10, Number(maxCapacityKgPerHour || 50));
  const minsPerOrder = Math.max(5, Math.round((avgOrderKg / capacity) * 60));
  return tokensAhead * minsPerOrder;
}

/**
 * Compute next monthly subscription date cleanly clamping dayOfMonth to 1..28.
 */
function computeNextSubscriptionDate(fromDate = new Date(), dayOfMonth) {
  const base = new Date(fromDate);
  const clampedDay = Math.min(28, Math.max(1, Number(dayOfMonth || base.getDate())));
  const next = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + 1, clampedDay));
  return next;
}

/**
 * Format token number with zero-padding (e.g., 4 -> "#04", 12 -> "#12").
 */
function formatToken(num) {
  if (!num || num <= 0) return '#00';
  return `#${String(num).padStart(2, '0')}`;
}

/**
 * Return lowest active per-kg grinding rate for a supplier.
 */
function getStartingGrindingRate(grindingRates = {}) {
  const values = Object.values(grindingRates)
    .map(Number)
    .filter((v) => Number.isFinite(v) && v > 0);
  return values.length > 0 ? Math.min(...values) : 5;
}

module.exports = {
  GRAIN_RATE_KEY,
  VALID_GRAINS,
  VALID_TEXTURES,
  VALID_SERVICE_MODES,
  VALID_ORDER_STATUSES,
  parseSlotDurationHours,
  calculateGrindingPrice,
  calculateReadymadePrice,
  computeSlotAvailability,
  estimateWaitMinutes,
  computeNextSubscriptionDate,
  formatToken,
  getStartingGrindingRate,
};
