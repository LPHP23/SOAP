/**
 * Admin Order Routes
 * API Composition routes for aggregated data
 */

const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');

// Get all orders with user details (composed)
router.get('/', orderController.getDetailedOrders);

// Get orders by specific user
router.get('/user/:userId', orderController.getOrdersByUser);

// Get single order with user details (composed)
router.get('/:orderId', orderController.getDetailedOrder);

// Update order status
router.put('/:orderId/status', orderController.updateOrderStatus);

module.exports = router;
