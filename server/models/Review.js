const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: true
  },
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: true
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    trim: true,
    maxlength: 500
  },
  reply: {
    type: String,
    trim: true,
    maxlength: 500
  }
}, {
  timestamps: true
});

reviewSchema.index({ supplier: 1, createdAt: -1 });

module.exports = mongoose.model('Review', reviewSchema);
