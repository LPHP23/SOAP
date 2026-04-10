// Identity Service - User Controller

const User = require('../models/User');
const ResponseHelper = require('../helpers/response.helper');

exports.updateUser = async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, phone, address },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return ResponseHelper.error(res, 'User not found', 404);
    }
    
    return ResponseHelper.success(res, user, 'User updated successfully');
  } catch (err) {
    return ResponseHelper.error(res, err.message, 400);
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    
    if (!user) {
      return ResponseHelper.error(res, 'User not found', 404);
    }
    
    return ResponseHelper.success(res, { id: user._id }, 'User deleted successfully');
  } catch (err) {
    return ResponseHelper.error(res, err.message, 400);
  }
};

exports.listUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    
    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    const users = await User.find(filter)
      .select('-password')
      .skip(skip)
      .limit(Number(limit));
    
    const total = await User.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);
    
    return ResponseHelper.paginated(
      res,
      users,
      {
        currentPage: Number(page),
        totalPages,
        total,
        limit: Number(limit)
      },
      'Users retrieved successfully'
    );
  } catch (err) {
    return ResponseHelper.error(res, err.message, 400);
  }
};
