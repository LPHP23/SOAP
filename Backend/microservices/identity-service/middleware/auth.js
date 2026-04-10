// Identity Service - Authentication Middleware

const jwt = require('jsonwebtoken');

/**
 * Middleware xác thực JWT token
 * Hỗ trợ cả HTTP-only cookie và Authorization header
 */
module.exports = (req, res, next) => {
  // Ưu tiên đọc token từ HTTP-only cookie (bảo mật hơn)
  let token = req.cookies?.accessToken;
  
  // Fallback: Đọc từ Authorization header để tương thích ngược
  if (!token) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    }
  }

  if (!token) {
    return res.status(401).json({ 
      error: 'Vui lòng đăng nhập để tiếp tục' 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        error: 'Token đã hết hạn, vui lòng đăng nhập lại' 
      });
    }
    return res.status(401).json({ 
      error: 'Token không hợp lệ' 
    });
  }
};
