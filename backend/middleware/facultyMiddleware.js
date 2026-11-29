const User = require('../models/User');

async function requireFacultyOrAdmin(req, res, next) {
  try {
    if (!req.session.user) {
      return res.status(401).json({
        message: 'Please log in first'
      });
    }

    const user = await User.findById(req.session.user.id);

    if (!user) {
      return res.status(401).json({
        message: 'User account not found'
      });
    }

    const role = user.role === 'user' ? 'student' : user.role;

    if (user.accountStatus !== 'Approved') {
      return res.status(403).json({
        message: 'Your account is not approved'
      });
    }

    if (role !== 'faculty' && role !== 'admin') {
      return res.status(403).json({
        message: 'Access denied. Faculty or Admin only.'
      });
    }

    next();

  } catch (error) {
    console.error('Faculty permission error:', error.message);

    res.status(500).json({
      message: 'Unable to verify permissions'
    });
  }
}

module.exports = requireFacultyOrAdmin;