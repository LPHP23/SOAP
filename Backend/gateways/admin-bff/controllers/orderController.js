/**
 * Admin Order Controller
 * API Composition pattern - aggregates data from multiple microservices
 * Replaces the old .populate() functionality from monolithic architecture
 */

const apiClient = require('../utils/apiClient');

const IDENTITY_SERVICE_URL = process.env.IDENTITY_SERVICE_URL || 'http://localhost:3001';
const ORDER_SERVICE_URL = process.env.ORDER_SERVICE_URL || 'http://localhost:3004';

/**
 * Get all orders with user details (API Composition)
 * Fetches orders from Order Service and user data from Identity Service
 * Mimics: Order.find().populate('user')
 */
exports.getDetailedOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    // Step 1: Fetch orders from Order Service
    const ordersResponse = await apiClient.get(
      `${ORDER_SERVICE_URL}/api/orders?page=${page}&limit=${limit}${status ? `&status=${status}` : ''}`,
      {
        headers: {
          Authorization: req.headers.authorization || ''
        }
      }
    );

    if (!ordersResponse.data || !Array.isArray(ordersResponse.data)) {
      return res.status(500).json({
        success: false,
        statusCode: 500,
        message: 'Invalid response from Order Service'
      });
    }

    // Step 2: Extract unique user IDs
    const userIds = [...new Set(ordersResponse.data.map(order => order.user))];

    // Step 3: Fetch user details from Identity Service (parallel requests)
    const userDetailsMap = {};
    try {
      const userDetailsPromises = userIds.map(userId =>
        apiClient.get(`${IDENTITY_SERVICE_URL}/api/users/${userId}`)
          .then(response => {
            userDetailsMap[userId] = response.data || response;
          })
          .catch(err => {
            console.warn(`Failed to fetch user ${userId}:`, err.message);
            userDetailsMap[userId] = { _id: userId, email: 'N/A', name: 'User Not Found' };
          })
      );

      await Promise.all(userDetailsPromises);
    } catch (err) {
      console.error('Error fetching user details:', err.message);
    }

    // Step 4: Merge user data into orders (Composition)
    const detailedOrders = ordersResponse.data.map(order => ({
      ...order,
      user: userDetailsMap[order.user] || { _id: order.user, email: 'N/A' }
    }));

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Detailed orders retrieved successfully',
      data: detailedOrders,
      pagination: ordersResponse.pagination || {
        currentPage: parseInt(page),
        totalPages: 1,
        total: detailedOrders.length
      }
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error fetching detailed orders:`, error.message);

    res.status(502).json({
      success: false,
      statusCode: 502,
      message: 'Failed to fetch detailed orders - downstream service error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get single order with user details
 */
exports.getDetailedOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Step 1: Fetch order from Order Service
    const orderResponse = await apiClient.get(
      `${ORDER_SERVICE_URL}/api/orders/${orderId}`,
      {
        headers: {
          Authorization: req.headers.authorization || ''
        }
      }
    );

    if (!orderResponse.data && !orderResponse._id) {
      return res.status(404).json({
        success: false,
        statusCode: 404,
        message: 'Order not found'
      });
    }

    const order = orderResponse.data || orderResponse;

    // Step 2: Fetch user details from Identity Service
    let userDetails = { _id: order.user, email: 'N/A' };
    try {
      const userResponse = await apiClient.get(
        `${IDENTITY_SERVICE_URL}/api/users/${order.user}`
      );
      userDetails = userResponse.data || userResponse;
    } catch (err) {
      console.warn(`Failed to fetch user ${order.user}:`, err.message);
    }

    // Step 3: Compose final response
    const detailedOrder = {
      ...order,
      user: userDetails
    };

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Detailed order retrieved successfully',
      data: detailedOrder
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error fetching detailed order:`, error.message);

    res.status(502).json({
      success: false,
      statusCode: 502,
      message: 'Failed to fetch order - downstream service error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Update order status (passes through to Order Service)
 */
exports.updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        statusCode: 400,
        message: 'Status is required'
      });
    }

    const updateResponse = await apiClient.put(
      `${ORDER_SERVICE_URL}/api/orders/${orderId}`,
      { status },
      {
        headers: {
          Authorization: req.headers.authorization || ''
        }
      }
    );

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'Order status updated successfully',
      data: updateResponse.data || updateResponse
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error updating order status:`, error.message);

    res.status(502).json({
      success: false,
      statusCode: 502,
      message: 'Failed to update order - downstream service error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Get orders by user (with composition)
 */
exports.getOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Step 1: Fetch user details from Identity Service
    let userDetails;
    try {
      const userResponse = await apiClient.get(
        `${IDENTITY_SERVICE_URL}/api/users/${userId}`
      );
      userDetails = userResponse.data || userResponse;
    } catch (err) {
      return res.status(404).json({
        success: false,
        statusCode: 404,
        message: 'User not found'
      });
    }

    // Step 2: Fetch orders for this user from Order Service
    const ordersResponse = await apiClient.get(
      `${ORDER_SERVICE_URL}/api/orders?userId=${userId}&page=${page}&limit=${limit}`,
      {
        headers: {
          Authorization: req.headers.authorization || ''
        }
      }
    );

    if (!ordersResponse.data || !Array.isArray(ordersResponse.data)) {
      return res.status(500).json({
        success: false,
        statusCode: 500,
        message: 'Invalid response from Order Service'
      });
    }

    res.status(200).json({
      success: true,
      statusCode: 200,
      message: 'User orders retrieved successfully',
      user: userDetails,
      data: ordersResponse.data,
      pagination: ordersResponse.pagination || {
        currentPage: parseInt(page),
        totalPages: 1,
        total: ordersResponse.data.length
      }
    });
  } catch (error) {
    console.error(`[${new Date().toISOString()}] Error fetching orders by user:`, error.message);

    res.status(502).json({
      success: false,
      statusCode: 502,
      message: 'Failed to fetch user orders - downstream service error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
