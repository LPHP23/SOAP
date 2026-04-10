const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  image: String,
  quantity: { type: Number, required: true, min: 1 },
  selectedSize: String,
  selectedColor: String
});

const shippingAddressSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  phone: { type: String, required: true },
  province: String,
  district: String,
  ward: String,
  street: { type: String, required: true },
  note: String
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderCode: { type: String, unique: true },
  items: [orderItemSchema],
  subtotal: { type: Number, required: true, min: 0 },
  shippingFee: { type: Number, default: 0, min: 0 },
  discount: { type: Number, default: 0, min: 0 },
  total: { type: Number, required: true, min: 0 },
  paymentMethod: { 
    type: String, 
    enum: ['cod', 'momo', 'vnpay', 'bank_transfer'], 
    default: 'cod' 
  },
  paymentStatus: { 
    type: String, 
    enum: ['unpaid', 'paid', 'refunded'], 
    default: 'unpaid' 
  },
  paymentTransactionId: String,
  paymentUrl: String,
  paidAt: Date,
  shippingAddress: { type: shippingAddressSchema, required: true },
  status: { 
    type: String, 
    enum: ['pending', 'confirmed', 'shipping', 'delivered', 'cancelled'], 
    default: 'pending' 
  },
  pendingAt: { type: Date, default: Date.now },
  confirmedAt: Date,
  shippingAt: Date,
  deliveredAt: Date,
  cancelledAt: Date,
  customerNote: String,
  adminNote: String,
  cancelReason: String
}, { timestamps: true });

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderCode: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ createdAt: -1 });

orderSchema.pre('save', async function(next) {
  if (!this.orderCode) {
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(1000 + Math.random() * 9000);
    this.orderCode = `ORD${timestamp}${random}`;
  }
  next();
});

orderSchema.statics.generateOrderCode = function() {
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `ORD${timestamp}${random}`;
};

orderSchema.methods.canBeCancelled = function() {
  return ['pending', 'confirmed'].includes(this.status);
};

orderSchema.methods.cancel = function(reason) {
  if (!this.canBeCancelled()) {
    throw new Error('Không thể hủy đơn hàng ở trạng thái hiện tại');
  }
  this.status = 'cancelled';
  this.cancelledAt = new Date();
  this.cancelReason = reason;
  return this.save();
};

module.exports = mongoose.model('Order', orderSchema);
