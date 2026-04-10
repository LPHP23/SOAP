const Order = require("../models/Order");
const Product = require("../models/Product");
const Cart = require("../models/Cart");

exports.createOrder = async (req, res) => {
  try {
    const {
      items,
      shippingAddress,
      paymentMethod = "cod",
      customerNote,
      discount = 0,
      shippingFee = 0,
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: "Items không thể rỗng" });
    }

    if (!shippingAddress) {
      return res
        .status(400)
        .json({ error: "Vui lòng cung cấp địa chỉ giao hàng" });
    }

    if (!shippingAddress.fullName || !shippingAddress.phone || !shippingAddress.street) {
      return res
        .status(400)
        .json({ error: "Thông tin địa chỉ giao hàng không đầy đủ (thiếu tên, SĐT hoặc địa chỉ)" });
    }

    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const total = subtotal + shippingFee - discount;

    if (total < 0) {
      return res.status(400).json({ error: "Tổng tiền không hợp lệ" });
    }

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res
          .status(400)
          .json({ error: `Sản phẩm ${item.name} không tồn tại` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          error: `Sản phẩm ${item.name} không đủ số lượng (còn ${product.stock})`,
        });
      }

      product.stock -= item.quantity;
      await product.save();
    }

    const order = new Order({
      user: req.user.id,
      items,
      subtotal,
      shippingFee,
      discount,
      total,
      paymentMethod,
      shippingAddress,
      customerNote,
      status: "pending",
      paymentStatus: "unpaid",
      pendingAt: new Date(),
    });

    await order.save();

    await Cart.findOneAndUpdate({ user: req.user.id }, { items: [] });

    res.status(201).json({
      success: true,
      statusCode: 201,
      message: "Đặt hàng thành công",
      data: {
        _id: order._id,
        orderCode: order.orderCode,
        total: order.total,
        status: order.status,
        paymentMethod: order.paymentMethod,
        createdAt: order.createdAt,
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const filter = { user: req.user.id };
    if (status) filter.status = status;

    const orders = await Order.find(filter)
      .sort("-createdAt")
      .skip(skip)
      .limit(Number(limit));

    const total = await Order.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    res.json({
      orders,
      pagination: {
        currentPage: Number(page),
        totalPages,
        total,
        limit: Number(limit),
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (order.user.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Không có quyền truy cập" });
    }

    res.json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.updateOrder = async (req, res) => {
  try {
    const { status, paymentStatus, adminNote } = req.body;

    const validStatuses = [
      "pending",
      "confirmed",
      "shipping",
      "delivered",
      "cancelled",
    ];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: "Status không hợp lệ" });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (status && status !== order.status) {
      order.status = status;

      switch (status) {
        case "confirmed":
          order.confirmedAt = new Date();
          break;
        case "shipping":
          order.shippingAt = new Date();
          break;
        case "delivered":
          order.deliveredAt = new Date();
          order.paymentStatus = "paid";

          for (const item of order.items) {
            await Product.findByIdAndUpdate(item.productId, {
              $inc: { sold: item.quantity },
            });
          }
          break;
        case "cancelled":
          order.cancelledAt = new Date();

          for (const item of order.items) {
            await Product.findByIdAndUpdate(item.productId, {
              $inc: { stock: item.quantity },
            });
          }
          break;
      }
    }

    if (paymentStatus) {
      order.paymentStatus = paymentStatus;
      if (paymentStatus === "paid") {
        order.paidAt = new Date();
      }
    }

    if (adminNote) {
      order.adminNote = adminNote;
    }

    await order.save();

    res.json({
      success: true,
      message: "Cập nhật đơn hàng thành công",
      order,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const { cancelReason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (order.user.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Không có quyền hủy đơn hàng này" });
    }

    if (!order.canBeCancelled()) {
      return res.status(400).json({
        error:
          "Không thể hủy đơn hàng ở trạng thái hiện tại. Vui lòng liên hệ bộ phận chăm sóc khách hàng.",
      });
    }

    await order.cancel(cancelReason);

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity },
      });
    }

    res.json({
      success: true,
      message: "Hủy đơn hàng thành công",
      order,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    if (req.user.role !== "admin") {
      return res.status(403).json({ error: "Không có quyền xóa đơn hàng" });
    }

    if (order.status !== "cancelled") {
      return res.status(400).json({ error: "Chỉ có thể xóa đơn hàng đã hủy" });
    }

    await Order.findByIdAndDelete(req.params.id);
    res.json({
      success: true,
      message: "Đã xóa đơn hàng",
      id: req.params.id,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getOrderHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const orders = await Order.find({ 
      user: req.user.id,
      status: 'delivered'
    })
      .sort("-deliveredAt")
      .skip(skip)
      .limit(Number(limit));

    const total = await Order.countDocuments({ 
      user: req.user.id,
      status: 'delivered'
    });
    const totalPages = Math.ceil(total / limit);

    res.json({
      orders,
      pagination: {
        currentPage: Number(page),
        totalPages,
        total,
        limit: Number(limit),
      },
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.lookupOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { phone } = req.query;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ error: "Không tìm thấy đơn hàng" });
    }

    if (phone && order.shippingAddress.phone !== phone) {
      return res.status(403).json({ error: "Thông tin không khớp" });
    }

    res.json({
      success: true,
      order,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = exports;
