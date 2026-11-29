const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const readymadeProductSchema = new mongoose.Schema({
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
  price: {
    type: Number,
    required: true,
    min: 0
  },
  inStock: {
    type: Boolean,
    default: true
  }
}, { _id: true });

const supplierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    type: String,
    required: true,
    trim: true
  },
  businessName: {
    type: String,
    required: true,
    trim: true
  },
  imageUrl: {
    type: String,
    default: '/src/assets/images/chakki_ganesh_mill_1795964179708.jpg'
  },
  distanceKm: {
    type: Number,
    default: 0.8
  },
  rating: {
    type: Number,
    default: 4.8,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isMachineOpen: {
    type: Boolean,
    default: true
  },
  currentServingToken: {
    type: Number,
    default: 0,
    min: 0
  },
  lastIssuedToken: {
    type: Number,
    default: 0,
    min: 0
  },
  lastTokenResetDate: {
    type: String,
    default: () => new Date().toISOString().slice(0, 10)
  },
  maxCapacityKgPerHour: {
    type: Number,
    default: 50,
    min: 5
  },
  grindingRates: {
    wheat: { type: Number, default: 6, min: 0 },
    jowar: { type: Number, default: 8, min: 0 },
    makka: { type: Number, default: 8, min: 0 },
    bajra: { type: Number, default: 8, min: 0 },
    multigrain: { type: Number, default: 10, min: 0 }
  },
  cleaningChargePerKg: {
    type: Number,
    default: 0,
    min: 0
  },
  pickupDeliveryCharge: {
    type: Number,
    default: 30,
    min: 0
  },
  availableSlots: {
    type: [String],
    default: [
      '08:00 AM - 10:00 AM',
      '10:00 AM - 12:00 PM',
      '04:00 PM - 06:00 PM',
      '06:00 PM - 08:00 PM'
    ]
  },
  readymadeProducts: {
    type: [readymadeProductSchema],
    default: []
  }
}, {
  timestamps: true
});

supplierSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

supplierSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Supplier', supplierSchema);
