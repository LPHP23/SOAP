// Identity Service - Authentication Controller

const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const ResponseHelper = require("../helpers/response.helper");

/**
 * Đăng ký tài khoản mới
 * @route POST /api/auth/register
 * @access Public
 */
exports.register = async (req, res, next) => {
  try {
    const { email, username, password, name, phone, address } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      return ResponseHelper.error(
        res,
        existingUser.email === email 
          ? "Email đã được sử dụng" 
          : "Username đã được sử dụng",
        409
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const user = new User({
      username,
      email,
      password: hashedPassword,
      name,
      phone: phone || "",
      address: address || "",
    });
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Set HTTP-only cookie (bảo mật hơn localStorage)
    res.cookie('accessToken', token, {
      httpOnly: true,  // Ngăn JavaScript truy cập
      secure: process.env.NODE_ENV === 'production',  // Chỉ HTTPS ở production
      sameSite: 'strict',  // Chống CSRF
      maxAge: 24 * 60 * 60 * 1000  // 1 ngày
    });

    // Prepare user response
    const userResponse = user.toObject();
    delete userResponse.password;

    return ResponseHelper.created(res, { token, user: userResponse }, 'Đăng ký thành công');
  } catch (err) {
    next(err);
  }
};

/**
 * Đăng nhập
 * @route POST /api/auth/login
 * @access Public
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return ResponseHelper.error(res, "Email hoặc mật khẩu không đúng", 401);
    }

    // Verify password
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return ResponseHelper.error(res, "Email hoặc mật khẩu không đúng", 401);
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // Set HTTP-only cookie
    res.cookie('accessToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000  // 1 ngày
    });

    // Prepare user response
    const userResponse = user.toObject();
    delete userResponse.password;

    return ResponseHelper.success(res, { token, user: userResponse }, 'Đăng nhập thành công');
  } catch (err) {
    next(err);
  }
};

/**
 * Lấy thông tin profile
 * @route GET /api/auth/profile
 * @access Private
 */
exports.profile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    
    if (!user) {
      return ResponseHelper.error(res, "Không tìm thấy người dùng", 404);
    }

    return ResponseHelper.success(res, user, 'Lấy thông tin thành công');
  } catch (err) {
    next(err);
  }
};

/**
 * Đăng xuất
 * @route POST /api/auth/logout
 * @access Private
 */
exports.logout = (req, res) => {
  // Xóa cookie
  res.clearCookie('accessToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  });

  return ResponseHelper.success(res, null, 'Đăng xuất thành công');
};
