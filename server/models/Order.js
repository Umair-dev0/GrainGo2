const mongoose = require('mongoose');

const readymadeItemSchema = new mongoose.Schema({
  productId: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  grainType: {
    type: String,
    enum: ['Wheat', 'Jowar', 'Makka', 'Bajra', 'Multigrain'],
    required: true
  },
  packSizeKg: {
    type: Number,
    enum: [5, 10, 25],
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  unitPrice: {
    type: Number,
    required: true,
    min: 0
  }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: true
  },
  orderType: {
    type: String,
    enum: ['CUSTOM_GRINDING', 'READYMADE_ATTA'],
    required: true,
    default: 'CUSTOM_GRINDING'
  },

  // Mode 1: CUSTOM_GRINDING
  grainType: {
    type: String,
    enum: ['Wheat', 'Jowar', 'Makka', 'Bajra', 'Multigrain']
  },
  approxWeightKg: {
    type: Number,
    min: 1
  },
  grindingTexture: {
    type: String,
    enum: ['Fine (Baarik)', 'Medium', 'Coarse (Mota)']
  },
  needsCleaning: {
    type: Boolean,
    default: false
  },
  slotDate: {
    type: Date
  },
  slotTime: {
    type: String,
    trim: true
  },
  tokenNumber: {
    type: Number,
    min: 1
  },
  serviceMode: {
    type: String,
    enum: ['SELF_DROP_PICKUP', 'HOME_PICKUP_DELIVERY'],
    default: 'SELF_DROP_PICKUP'
  },
  pickupDeliveryCharge: {
    type: Number,
    default: 0,
    min: 0
  },

  // Mode 2: READYMADE_ATTA
  items: {
    type: [readymadeItemSchema],
    default: []
  },
  isMonthlySubscription: {
    type: Boolean,
    default: false
  },
  subscriptionActive: {
    type: Boolean,
    default: false
  },
  subscriptionDayOfMonth: {
    type: Number,
    min: 1,
    max: 28
  },
  nextSubscriptionDate: {
    type: Date
  },

  // Common Order Fields
  status: {
    type: String,
    enum: [
      'TOKEN_BOOKED',
      'GRAIN_RECEIVED',
      'GRINDING_IN_PROGRESS',
      'READY',
      'OUT_FOR_DELIVERY',
      'COMPLETED',
      'CANCELLED'
    ],
    default: 'TOKEN_BOOKED'
  },
  priceBreakdown: {
    baseAmount: { type: Number, required: true, min: 0 },
    cleaningAmount: { type: Number, default: 0, min: 0 },
    deliveryAmount: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 }
  },
  deliveryAddress: {
    type: String,
    trim: true
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'upi', 'card'],
    default: 'cash'
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

orderSchema.pre('validate', function (next) {
  if (this.orderType === 'CUSTOM_GRINDING') {
    if (!this.grainType) {
      this.invalidate('grainType', 'grainType is required for CUSTOM_GRINDING orders');
    }
    if (!this.approxWeightKg || this.approxWeightKg < 1) {
      this.invalidate('approxWeightKg', 'approxWeightKg must be at least 1 kg for CUSTOM_GRINDING orders');
    }
    if (!this.grindingTexture) {
      this.invalidate('grindingTexture', 'grindingTexture is required for CUSTOM_GRINDING orders');
    }
    if (!this.slotDate) {
      this.invalidate('slotDate', 'slotDate is required for CUSTOM_GRINDING orders');
    }
    if (!this.slotTime) {
      this.invalidate('slotTime', 'slotTime is required for CUSTOM_GRINDING orders');
    }
  } else if (this.orderType === 'READYMADE_ATTA') {
    if (!Array.isArray(this.items) || this.items.length === 0) {
      this.invalidate('items', 'At least one readymade atta item is required for READYMADE_ATTA orders');
    }
  }
  next();
});

orderSchema.index({ supplier: 1, slotDate: 1, tokenNumber: 1 });
orderSchema.index({ customer: 1, createdAt: -1 });
orderSchema.index({ supplier: 1, orderType: 1, createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
