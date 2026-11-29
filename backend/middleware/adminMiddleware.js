const User = require('../models/User');

async function requireAdmin(req, res, next) {
  try {
    if (!req.session.user) {
      return res.status(401).json({
        message: 'Please log in first'
      });
    }

    const user = await User.findById(req.session.user.id);

    if (!user || user.role !== 'admin') {
      return res.status(403).json({
        message: 'Access denied. Admin only.'
      });
    }

    next();

  } catch (error) {
    console.error('Admin permission error:', error.message);

    res.status(500).json({
      message: 'Unable to verify admin permissions'
    });
  }
}

module.exports = requireAdmin;