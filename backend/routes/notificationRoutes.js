const express = require('express');
const router = express.Router();

const Notification = require('../models/Notification');
const requireAuth = require('../middleware/authMiddleware');


// Get all notifications of logged-in user
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user.id;

    const notifications = await Notification.find({
      recipient: userId
    })
      .populate('actor', 'name role')
      .populate('relatedItem', 'name status')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      notifications
    });

  } catch (error) {
    console.error('Get notifications error:', error.message);

    res.status(500).json({
      message: 'Unable to fetch notifications'
    });
  }
});


// Get unread notification count
router.get('/unread-count', requireAuth, async (req, res) => {
  try {
    const userId = req.session.user.id;

    const unreadCount = await Notification.countDocuments({
      recipient: userId,
      isRead: false
    });

    res.json({
      success: true,
      unreadCount
    });

  } catch (error) {
    console.error('Unread count error:', error.message);

    res.status(500).json({
      message: 'Unable to get unread count'
    });
  }
});


// Mark one notification as read
router.patch('/:id/read', requireAuth, async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipient: req.session.user.id
      },
      {
        isRead: true,
        readAt: new Date()
      },
      {
        new: true
      }
    );

    if (!notification) {
      return res.status(404).json({
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification marked as read',
      notification
    });

  } catch (error) {
    console.error('Mark notification error:', error.message);

    res.status(500).json({
      message: 'Unable to update notification'
    });
  }
});


// Mark all notifications as read
router.patch('/read-all', requireAuth, async (req, res) => {
  try {
    await Notification.updateMany(
      {
        recipient: req.session.user.id,
        isRead: false
      },
      {
        isRead: true,
        readAt: new Date()
      }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read'
    });

  } catch (error) {
    console.error('Mark all notifications error:', error.message);

    res.status(500).json({
      message: 'Unable to update notifications'
    });
  }
});


module.exports = router;