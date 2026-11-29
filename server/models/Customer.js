const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  pin: {
    type: String,
    required: true
  },
  email: {
    type: String,
    trim: true,
    lowercase: true
  },
  address: {
    type: String,
    required: true,
    trim: true
  },
  customerType: {
    type: String,
    enum: ['home', 'shop', 'office'],
    default: 'home'
  },
  suppliers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  notes: {
    type: String,
    trim: true
  },
  supplierNotes: [{
    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Supplier'
    },
    notes: String,
    updatedAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

customerSchema.methods.getNotesForSupplier = function (supplierId) {
  if (!this.supplierNotes) return '';
  const noteObj = this.supplierNotes.find(n => String(n.supplier) === String(supplierId));
  return noteObj ? noteObj.notes : '';
};

customerSchema.methods.setNotesForSupplier = function (supplierId, notes) {
  if (!this.supplierNotes) this.supplierNotes = [];
  const idx = this.supplierNotes.findIndex(n => String(n.supplier) === String(supplierId));
  if (idx >= 0) {
    this.supplierNotes[idx].notes = notes;
    this.supplierNotes[idx].updatedAt = new Date();
  } else {
    this.supplierNotes.push({ supplier: supplierId, notes, updatedAt: new Date() });
  }
};

customerSchema.index({ phone: 1 });

module.exports = mongoose.model('Customer', customerSchema);
