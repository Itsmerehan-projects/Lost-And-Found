const express = require('express');
const router = express.Router();

const mongoose = require('mongoose');

const Item = require('../models/Item');
const User = require('../models/User');
const Claim = require('../models/Claim');
const Audit = require('../models/Audit');
const Activity = require('../models/Activity');

const requireAdmin = require('../middleware/adminMiddleware');
const requireFacultyOrAdmin = require('../middleware/facultyMiddleware');

const { logActivity, logAudit } = require('../utils/activityLogger');

const {
  createNotification
} = require('../utils/notificationHelper');


// ==========================================
// TRACKING HELPERS
// ==========================================

// Prevent tracking errors from breaking successful operations.
async function safelyTrack(task, label) {
  try {
    await task();
  } catch (error) {
    console.error(`${label} error:`, error.message);
  }
}


// Get the current logged-in user's ID.
function getActorId(req) {
  return req.session.user.id;
}


// Create activity, audit and notification records separately.
async function recordAction({
  actor,
  recipient = null,
  item = null,
  claim = null,
  itemName = '',
  itemStatus = '',
  action,
  details = '',
  metadata = {},
  auditAction = '',
  itemId = null,
  claimId = null,
  targetUser = null,
  notification = null
}) {
  await safelyTrack(
    () => logActivity({
      user: actor,
      recipient,
      item,
      claim,
      itemName,
      itemStatus,
      action,
      details,
      metadata
    }),
    'Activity logging'
  );

  if (auditAction) {
    await safelyTrack(
      () => logAudit({
        actor,
        action: auditAction,
        itemId,
        itemName,
        claimId,
        targetUser,
        details
      }),
      'Audit logging'
    );
  }

  if (notification && recipient) {
    await safelyTrack(
      () => createNotification({
        recipient,
        actor,
        title: notification.title,
        message: notification.message,
        type: notification.type || 'system',
        link: notification.link || '/',
        relatedItem: item,
        relatedClaim: claim
      }),
      'Notification creation'
    );
  }
}


// ==========================================
// ADMIN: FACULTY MANAGEMENT
// ==========================================

// Get all faculty members
router.get('/faculty', requireAdmin, async (req, res) => {
  try {
    const faculty = await User.find({
      role: 'faculty'
    })
      .select('-password -googleId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: faculty.length,
      faculty
    });

  } catch (error) {
    console.error('Fetch faculty error:', error.message);

    res.status(500).json({
      message: 'Failed to fetch faculty members'
    });
  }
});


// Get pending faculty registrations
router.get('/faculty/pending', requireAdmin, async (req, res) => {
  try {
    const faculty = await User.find({
      role: 'faculty',
      accountStatus: 'Pending'
    })
      .select('-password -googleId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: faculty.length,
      faculty
    });

  } catch (error) {
    console.error('Fetch pending faculty error:', error.message);

    res.status(500).json({
      message: 'Failed to fetch pending faculty'
    });
  }
});


// Approve faculty registration
router.patch('/faculty/:id/approve', requireAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid faculty ID'
      });
    }

    const faculty = await User.findOne({
      _id: req.params.id,
      role: 'faculty'
    });

    if (!faculty) {
      return res.status(404).json({
        message: 'Faculty member not found'
      });
    }

    if (faculty.accountStatus !== 'Pending') {
      return res.status(400).json({
        message: 'This faculty registration has already been reviewed'
      });
    }

    faculty.accountStatus = 'Approved';
    await faculty.save();

    await recordAction({
      actor: getActorId(req),
      recipient: faculty._id,
      action: 'FACULTY_APPROVED',
      details: `Admin approved faculty account for ${faculty.name}.`,
      auditAction: 'FACULTY_APPROVED',
      targetUser: faculty._id,
      notification: {
        title: 'Faculty account approved',
        message: 'Your faculty account has been approved. You can now log in.',
        type: 'faculty',
        link: '/login'
      }
    });

    res.status(200).json({
      success: true,
      message: 'Faculty account approved successfully',
      faculty: {
        id: faculty._id,
        name: faculty.name,
        email: faculty.email,
        role: faculty.role,
        accountStatus: faculty.accountStatus
      }
    });

  } catch (error) {
    console.error('Approve faculty error:', error.message);

    res.status(500).json({
      message: 'Failed to approve faculty'
    });
  }
});


// Reject faculty registration
router.patch('/faculty/:id/reject', requireAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid faculty ID'
      });
    }

    const faculty = await User.findOne({
      _id: req.params.id,
      role: 'faculty'
    });

    if (!faculty) {
      return res.status(404).json({
        message: 'Faculty member not found'
      });
    }

    if (faculty.accountStatus !== 'Pending') {
      return res.status(400).json({
        message: 'This faculty registration has already been reviewed'
      });
    }

    faculty.accountStatus = 'Rejected';
    await faculty.save();

    await recordAction({
      actor: getActorId(req),
      recipient: faculty._id,
      action: 'FACULTY_REJECTED',
      details: `Admin rejected faculty registration for ${faculty.name}.`,
      auditAction: 'FACULTY_REJECTED',
      targetUser: faculty._id,
      notification: {
        title: 'Faculty registration rejected',
        message: 'Your faculty registration was not approved.',
        type: 'faculty',
        link: '/login'
      }
    });

    res.status(200).json({
      success: true,
      message: 'Faculty registration rejected',
      faculty: {
        id: faculty._id,
        name: faculty.name,
        email: faculty.email,
        role: faculty.role,
        accountStatus: faculty.accountStatus
      }
    });

  } catch (error) {
    console.error('Reject faculty error:', error.message);

    res.status(500).json({
      message: 'Failed to reject faculty'
    });
  }
});


// ==========================================
// FACULTY: ITEM MANAGEMENT
// ==========================================

// Get all pending reports
router.get('/pending', requireFacultyOrAdmin, async (req, res) => {
  try {
    const items = await Item.find({
      approvalStatus: 'Pending'
    })
      .sort({ createdAt: -1 })
      .populate('owner', 'name email');

    res.status(200).json({
      success: true,
      count: items.length,
      items
    });

  } catch (error) {
    console.error('Fetch pending reports error:', error.message);

    res.status(500).json({
      message: 'Failed to fetch pending reports'
    });
  }
});


// Get all reported items
router.get('/items', requireFacultyOrAdmin, async (req, res) => {
  try {
    const items = await Item.find()
      .sort({ createdAt: -1 })
      .populate('owner', 'name email');

    res.status(200).json({
      success: true,
      count: items.length,
      items
    });

  } catch (error) {
    console.error('Fetch all items error:', error.message);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch items'
    });
  }
});


// Approve a report
router.patch('/items/:id/approve', requireFacultyOrAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid item ID'
      });
    }

    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        message: 'Item not found'
      });
    }

    if (item.approvalStatus !== 'Pending') {
      return res.status(400).json({
        message: 'This report has already been reviewed'
      });
    }

    item.approvalStatus = 'Approved';
    await item.save();

    const actor = getActorId(req);

    await recordAction({
      actor,
      recipient: item.owner,
      item: item._id,
      itemName: item.name,
      itemStatus: item.status,
      action: 'ITEM_APPROVED',
      details: `The report "${item.name}" was approved.`,
      metadata: {
        approvalStatus: 'Approved'
      },
      auditAction: 'ITEM_APPROVED',
      itemId: item._id,
      notification: {
        title: 'Item report approved',
        message: `Your ${item.status.toLowerCase()} item report "${item.name}" has been approved.`,
        type: 'item',
        link: '/dashboard'
      }
    });

    res.status(200).json({
      success: true,
      message: 'Report approved successfully',
      item
    });

  } catch (error) {
    console.error('Approve report error:', error.message);

    res.status(500).json({
      message: 'Unable to approve report'
    });
  }
});


// Reject a report
router.patch('/items/:id/reject', requireFacultyOrAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid item ID'
      });
    }

    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        message: 'Item not found'
      });
    }

    if (item.approvalStatus !== 'Pending') {
      return res.status(400).json({
        message: 'This report has already been reviewed'
      });
    }

    item.approvalStatus = 'Rejected';
    await item.save();

    const actor = getActorId(req);

    await recordAction({
      actor,
      recipient: item.owner,
      item: item._id,
      itemName: item.name,
      itemStatus: item.status,
      action: 'ITEM_REJECTED',
      details: `The report "${item.name}" was rejected.`,
      metadata: {
        approvalStatus: 'Rejected'
      },
      auditAction: 'ITEM_REJECTED',
      itemId: item._id,
      notification: {
        title: 'Item report rejected',
        message: `Your ${item.status.toLowerCase()} item report "${item.name}" was rejected.`,
        type: 'item',
        link: '/dashboard'
      }
    });

    res.status(200).json({
      success: true,
      message: 'Report rejected successfully',
      item
    });

  } catch (error) {
    console.error('Reject report error:', error.message);

    res.status(500).json({
      message: 'Unable to reject report'
    });
  }
});


// ==========================================
// FACULTY: CLAIM MANAGEMENT
// ==========================================

// Get all claims
router.get('/claims', requireFacultyOrAdmin, async (req, res) => {
  try {
    const claims = await Claim.find()
      .sort({ createdAt: -1 })
      .populate('item', 'name status location image')
      .populate('claimant', 'name email');

    res.status(200).json({
      success: true,
      count: claims.length,
      claims
    });

  } catch (error) {
    console.error('Fetch claims error:', error.message);

    res.status(500).json({
      message: 'Failed to fetch claims'
    });
  }
});


// Approve a claim
router.patch('/claims/:id/approve', requireFacultyOrAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid claim ID'
      });
    }

    const claim = await Claim.findById(req.params.id)
      .populate('item', 'name status location owner')
      .populate('claimant', 'name email');

    if (!claim) {
      return res.status(404).json({
        message: 'Claim not found'
      });
    }

    if (claim.status !== 'Pending') {
      return res.status(400).json({
        message: 'This claim has already been reviewed'
      });
    }

    claim.status = 'Approved';
    await claim.save();

    const actor = getActorId(req);
    const item = claim.item;
    const claimant = claim.claimant;

    await recordAction({
      actor,
      recipient: claimant?._id,
      item: item?._id,
      claim: claim._id,
      itemName: item?.name || '',
      itemStatus: item?.status || '',
      action: 'CLAIM_APPROVED',
      details: `Your claim for "${item?.name || 'an item'}" was approved.`,
      metadata: {
        claimStatus: 'Approved'
      },
      auditAction: 'CLAIM_APPROVED',
      itemId: item?._id || null,
      itemName: item?.name || '',
      claimId: claim._id,
      notification: {
        title: 'Claim approved',
        message: `Your claim for "${item?.name || 'an item'}" has been approved.`,
        type: 'claim',
        link: '/dashboard'
      }
    });

    // Also inform the person who reported the found item.
    if (item?.owner) {
      await safelyTrack(
        () => createNotification({
          recipient: item.owner,
          actor,
          title: 'Claim approved for your item',
          message: `A claim for your found item "${item.name}" has been approved.`,
          type: 'claim',
          link: '/dashboard',
          relatedItem: item._id,
          relatedClaim: claim._id
        }),
        'Item owner claim notification'
      );
    }

    res.status(200).json({
      success: true,
      message: 'Claim approved successfully',
      claim
    });

  } catch (error) {
    console.error('Approve claim error:', error.message);

    res.status(500).json({
      message: 'Failed to approve claim'
    });
  }
});


// Reject a claim
router.patch('/claims/:id/reject', requireFacultyOrAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid claim ID'
      });
    }

    const claim = await Claim.findById(req.params.id)
      .populate('item', 'name status location')
      .populate('claimant', 'name email');

    if (!claim) {
      return res.status(404).json({
        message: 'Claim not found'
      });
    }

    if (claim.status !== 'Pending') {
      return res.status(400).json({
        message: 'This claim has already been reviewed'
      });
    }

    claim.status = 'Rejected';
    await claim.save();

    const actor = getActorId(req);
    const item = claim.item;
    const claimant = claim.claimant;

    await recordAction({
      actor,
      recipient: claimant?._id,
      item: item?._id,
      claim: claim._id,
      itemName: item?.name || '',
      itemStatus: item?.status || '',
      action: 'CLAIM_REJECTED',
      details: `Your claim for "${item?.name || 'an item'}" was rejected.`,
      metadata: {
        claimStatus: 'Rejected'
      },
      auditAction: 'CLAIM_REJECTED',
      itemId: item?._id || null,
      itemName: item?.name || '',
      claimId: claim._id,
      notification: {
        title: 'Claim rejected',
        message: `Your claim for "${item?.name || 'an item'}" was rejected.`,
        type: 'claim',
        link: '/dashboard'
      }
    });

    res.status(200).json({
      success: true,
      message: 'Claim rejected successfully',
      claim
    });

  } catch (error) {
    console.error('Reject claim error:', error.message);

    res.status(500).json({
      message: 'Failed to reject claim'
    });
  }
});


// ==========================================
// ADMIN: AUDIT AND ACTIVITY LOGS
// ==========================================

// Get audit logs
router.get('/logs/audit', requireAdmin, async (req, res) => {
  try {
    const logs = await Audit.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('actor', 'name email')
      .populate('targetUser', 'name email');

    res.status(200).json({
      success: true,
      logs
    });

  } catch (error) {
    console.error('Fetch audit logs error:', error.message);

    res.status(500).json({
      message: 'Failed to fetch audit logs'
    });
  }
});


// Get activity logs
router.get('/logs/activity', requireAdmin, async (req, res) => {
  try {
    const logs = await Activity.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('user', 'name email')
      .populate('recipient', 'name email')
      .populate('item', 'name status')
      .populate('claim');

    res.status(200).json({
      success: true,
      logs
    });

  } catch (error) {
    console.error('Fetch activity logs error:', error.message);

    res.status(500).json({
      message: 'Failed to fetch activity logs'
    });
  }
});


// ==========================================
// ADMIN: BLOCK / UNBLOCK / DELETE FACULTY
// ==========================================

// Block a faculty account
router.patch('/faculty/:id/block', requireAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid faculty ID'
      });
    }

    const faculty = await User.findOne({
      _id: req.params.id,
      role: 'faculty'
    });

    if (!faculty) {
      return res.status(404).json({
        message: 'Faculty member not found'
      });
    }

    if (faculty.accountStatus !== 'Approved') {
      return res.status(400).json({
        message: 'Only approved faculty accounts can be blocked'
      });
    }

    faculty.accountStatus = 'Blocked';
    await faculty.save();

    await recordAction({
      actor: getActorId(req),
      recipient: faculty._id,
      action: 'FACULTY_BLOCKED',
      details: `Admin blocked faculty account for ${faculty.name}.`,
      auditAction: 'FACULTY_BLOCKED',
      targetUser: faculty._id,
      notification: {
        title: 'Faculty account blocked',
        message: 'Your faculty account has been blocked by an administrator.',
        type: 'faculty',
        link: '/login'
      }
    });

    res.status(200).json({
      success: true,
      message: 'Faculty account blocked successfully'
    });

  } catch (error) {
    console.error('Block faculty error:', error.message);

    res.status(500).json({
      message: 'Failed to block faculty account'
    });
  }
});


// Unblock a faculty account
router.patch('/faculty/:id/unblock', requireAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid faculty ID'
      });
    }

    const faculty = await User.findOne({
      _id: req.params.id,
      role: 'faculty'
    });

    if (!faculty) {
      return res.status(404).json({
        message: 'Faculty member not found'
      });
    }

    if (faculty.accountStatus !== 'Blocked') {
      return res.status(400).json({
        message: 'This faculty account is not blocked'
      });
    }

    faculty.accountStatus = 'Approved';
    await faculty.save();

    await recordAction({
      actor: getActorId(req),
      recipient: faculty._id,
      action: 'FACULTY_UNBLOCKED',
      details: `Admin unblocked faculty account for ${faculty.name}.`,
      auditAction: 'FACULTY_UNBLOCKED',
      targetUser: faculty._id,
      notification: {
        title: 'Faculty account unblocked',
        message: 'Your faculty account has been unblocked. You can log in again.',
        type: 'faculty',
        link: '/login'
      }
    });

    res.status(200).json({
      success: true,
      message: 'Faculty account unblocked successfully'
    });

  } catch (error) {
    console.error('Unblock faculty error:', error.message);

    res.status(500).json({
      message: 'Failed to unblock faculty account'
    });
  }
});


// Permanently delete a faculty account
router.delete('/faculty/:id', requireAdmin, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid faculty ID'
      });
    }

    const faculty = await User.findOne({
      _id: req.params.id,
      role: 'faculty'
    });

    if (!faculty) {
      return res.status(404).json({
        message: 'Faculty member not found'
      });
    }

    const actor = getActorId(req);

    // Record deletion before removing the account.
    await safelyTrack(
      () => logAudit({
        actor,
        action: 'FACULTY_DELETED',
        targetUser: faculty._id,
        details: `Admin permanently deleted faculty account: ${faculty.name} (${faculty.email}).`
      }),
      'Faculty deletion audit'
    );

    await User.findByIdAndDelete(faculty._id);

    res.status(200).json({
      success: true,
      message: 'Faculty account deleted successfully'
    });

  } catch (error) {
    console.error('Delete faculty error:', error.message);

    res.status(500).json({
      message: 'Failed to delete faculty account'
    });
  }
});

module.exports = router;