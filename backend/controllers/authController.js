const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');

const googleClient = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID
);



function getUserRole(user) {
  return user.role === 'user' ? 'student' : user.role;
}


function createUserSession(req, res, user, message) {
  req.session.regenerate((error) => {
    if (error) {
      return res.status(500).json({
        message: 'Unable to create login session'
      });
    }

    req.session.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: getUserRole(user)
    };

    req.session.save((saveError) => {
      if (saveError) {
        return res.status(500).json({
          message: 'Unable to save login session'
        });
      }

      return res.status(200).json({
        message,
        user: req.session.user
      });
    });
  });
}


function checkAccountStatus(user, res) {
  if (user.accountStatus === 'Blocked') {
    res.status(403).json({
      message: 'Your account has been blocked. Please contact the administrator.'
    });
    return false;
  }

  if (user.accountStatus === 'Pending') {
    res.status(403).json({
      message: 'Your faculty account is waiting for admin approval.'
    });
    return false;
  }

  if (user.accountStatus === 'Rejected') {
    res.status(403).json({
      message: 'Your faculty registration was rejected. Please contact the administrator.'
    });
    return false;
  }

  return true;
}



exports.register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Please fill in all fields'
      });
    }

    if (!['student', 'faculty'].includes(role)) {
      return res.status(400).json({
        message: 'Please select a valid account type'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must contain at least 6 characters'
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (existingUser) {
      return res.status(409).json({
        message: 'Email is already registered'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role,
      accountStatus: role === 'faculty' ? 'Pending' : 'Approved'
    });

    // Faculty must wait for Admin approval
    if (role === 'faculty') {
      return res.status(201).json({
        message: 'Faculty registration submitted. Please wait for admin approval.',
        pendingApproval: true
      });
    }

    // Students can log in immediately
    return createUserSession(
      req,
      res,
      user,
      'Student registration successful'
    );

  } catch (error) {
    console.error('Registration error:', error.message);

    return res.status(500).json({
      message: 'Registration failed. Please try again.'
    });
  }
};



exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please enter your email and password'
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!user || !user.password) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    if (!checkAccountStatus(user, res)) {
      return;
    }

    return createUserSession(
      req,
      res,
      user,
      'Login successful'
    );

  } catch (error) {
    console.error('Login error:', error.message);

    return res.status(500).json({
      message: 'Login failed. Please try again.'
    });
  }
};


// ==========================================
// LOGIN OR REGISTER USING GOOGLE
// ==========================================

exports.googleLogin = async (req, res) => {
  try {
    const { credential } = req.body;

    if (!credential) {
      return res.status(400).json({
        message: 'Google credential is missing'
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    if (!payload || !payload.email || !payload.email_verified) {
      return res.status(401).json({
        message: 'Google email is not verified'
      });
    }

    const googleId = payload.sub;
    const email = payload.email.toLowerCase();
    const name = payload.name || email.split('@')[0];

    let user = await User.findOne({ email });

    if (user) {
      if (user.googleId && user.googleId !== googleId) {
        return res.status(409).json({
          message: 'This email is linked to another Google account'
        });
      }

      if (!user.googleId) {
        user.googleId = googleId;
        await user.save();
      }

    } else {
      // New Google accounts are always Students
      user = await User.create({
        name,
        email,
        googleId,
        role: 'student',
        accountStatus: 'Approved'
      });
    }

    // Do not allow blocked or unapproved faculty accounts
    if (!checkAccountStatus(user, res)) {
      return;
    }

    return createUserSession(
      req,
      res,
      user,
      'Google login successful'
    );

  } catch (error) {
    console.error('Google login error:', error.message);

    return res.status(401).json({
      message: 'Google authentication failed'
    });
  }
};


// ==========================================
// GET CURRENTLY LOGGED-IN USER
// ==========================================

exports.getMe = async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({
        message: 'You are not logged in'
      });
    }

    const user = await User.findById(req.session.user.id);

    // Account no longer exists or has been blocked
    if (!user || user.accountStatus === 'Blocked') {
      return req.session.destroy(() => {
        res.clearCookie('connect.sid');

        return res.status(401).json({
          message: 'Your account is unavailable. Please contact the administrator.'
        });
      });
    }

    // Faculty must have Admin approval
    if (
      user.role === 'faculty' &&
      user.accountStatus !== 'Approved'
    ) {
      return req.session.destroy(() => {
        res.clearCookie('connect.sid');

        return res.status(403).json({
          message: 'Your faculty account is not approved.'
        });
      });
    }

    // Return the latest user information from the database
    const currentUser = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: getUserRole(user)
    };

    req.session.user = currentUser;

    return res.status(200).json({
      user: currentUser
    });

  } catch (error) {
    console.error('Get current user error:', error.message);

    return res.status(500).json({
      message: 'Unable to fetch user information'
    });
  }
};


// ==========================================
// LOGOUT
// ==========================================

exports.logout = (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({
        message: 'Logout failed'
      });
    }

    res.clearCookie('connect.sid');

    return res.status(200).json({
      message: 'Logout successful'
    });
  });
};