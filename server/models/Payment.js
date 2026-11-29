const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order'
  },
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
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  amountPaid: {
    type: Number,
    default: 0,
    min: 0
  },
  paymentDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'upi', 'card'],
    default: 'cash'
  },
  paymentType: {
    type: String,
    enum: ['grinding', 'readymade_atta', 'subscription', 'advance'],
    default: 'grinding'
  },
  status: {
    type: String,
    enum: ['completed', 'pending', 'failed'],
    default: 'completed'
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

paymentSchema.index({ supplier: 1, paymentDate: -1 });
paymentSchema.index({ customer: 1, paymentDate: -1 });
paymentSchema.index({ order: 1 }, { sparse: true });

paymentSchema.pre('save', function (next) {
  if (this.amountPaid >= this.amount) {
    this.status = 'completed';
  } else if (this.status !== 'failed') {
    this.status = 'pending';
  }
  next();
});

module.exports = mongoose.model('Payment', paymentSchema);
