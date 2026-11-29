const express = require('express');
const router = express.Router();

const Activity = require('../models/Activity');
const Audit = require('../models/Audit');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const User = require('../models/User');

const requireAuth = require('../middleware/authMiddleware');
const requireFaculty = require('../middleware/facultyMiddleware');
const requireAdmin = require('../middleware/adminMiddleware');


// STUDENT TRACKING
router.get('/student', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user.id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    const role = user.role === 'user' ? 'student' : user.role;

    if (role !== 'student') {
      return res.status(403).json({
        message: 'Student access only'
      });
    }

    const [activities, items, claims] = await Promise.all([

      Activity.find({
        $or: [
          { user: userId },
          { recipient: userId }
        ]
      })
        .populate('item', 'name status approvalStatus')
        .populate('claim', 'status')
        .sort({ createdAt: -1 })
        .limit(100),

      Item.find({
        owner: userId
      }).sort({ createdAt: -1 }),

      Claim.find({
        claimant: userId
      })
        .populate('item', 'name status approvalStatus')
        .sort({ createdAt: -1 })

    ]);

    res.json({
      success: true,
      activities,
      items,
      claims
    });

  } catch (error) {
    console.error('Student tracking error:', error.message);

    res.status(500).json({
      message: 'Unable to load student tracking'
    });
  }
});


// FACULTY TRACKING
router.get('/faculty', requireFaculty, async (req, res) => {
  try {
    const userId = req.session.user.id;

    const [activities, pendingItems, pendingClaims] =
      await Promise.all([

        Activity.find({
          user: userId
        })
          .populate('item', 'name status')
          .populate('claim', 'status')
          .sort({ createdAt: -1 })
          .limit(100),

        Item.find({
          approvalStatus: 'Pending'
        })
          .populate('owner', 'name email')
          .sort({ createdAt: -1 }),

        Claim.find({
          status: 'Pending'
        })
          .populate('item', 'name status')
          .populate('claimant', 'name email')
          .sort({ createdAt: -1 })

      ]);

    res.json({
      success: true,
      activities,
      pendingItems,
      pendingClaims
    });

  } catch (error) {
    console.error('Faculty tracking error:', error.message);

    res.status(500).json({
      message: 'Unable to load faculty tracking'
    });
  }
});


// ADMIN TRACKING
router.get('/admin', requireAdmin, async (req, res) => {
  try {
    const [
      activities,
      auditLogs,
      pendingItems,
      pendingClaims,
      pendingFaculty,
      totalStudents,
      totalFaculty
    ] = await Promise.all([

      Activity.find()
        .populate('user', 'name email role')
        .populate('recipient', 'name email role')
        .populate('item', 'name status')
        .populate('claim', 'status')
        .sort({ createdAt: -1 })
        .limit(100),

      Audit.find()
        .populate('actor', 'name email role')
        .populate('targetUser', 'name email role')
        .sort({ createdAt: -1 })
        .limit(100),

      Item.countDocuments({
        approvalStatus: 'Pending'
      }),

      Claim.countDocuments({
        status: 'Pending'
      }),

      User.countDocuments({
        role: 'faculty',
        accountStatus: 'Pending'
      }),

      User.countDocuments({
        role: { $in: ['student', 'user'] }
      }),

      User.countDocuments({
        role: 'faculty',
        accountStatus: 'Approved'
      })

    ]);

    res.json({
      success: true,

      summary: {
        pendingItems,
        pendingClaims,
        pendingFaculty,
        totalStudents,
        totalFaculty
      },

      activities,
      auditLogs
    });

  } catch (error) {
    console.error('Admin tracking error:', error.message);

    res.status(500).json({
      message: 'Unable to load admin tracking'
    });
  }
});


module.exports = router;