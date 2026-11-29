


const Notification = require('../models/Notification');

// Create a notification for one user
async function createNotification({
  recipient,
  actor = null,
  title,
  message,
  type = 'system',
  link = '/',
  relatedItem = null,
  relatedClaim = null
}) {
  try {
    if (!recipient || !title || !message) {
      throw new Error('Recipient, title and message are required');
    }

    const notification = await Notification.create({
      recipient,
      actor,
      title,
      message,
      type,
      link,
      relatedItem,
      relatedClaim
    });

    return notification;

  } catch (error) {
    console.error('Notification creation error:', error.message);
    throw error;
  }
}


// Create notifications for multiple users
async function notifyMultipleUsers({
  recipients,
  actor = null,
  title,
  message,
  type = 'system',
  link = '/',
  relatedItem = null,
  relatedClaim = null
}) {
  try {
    if (!Array.isArray(recipients) || recipients.length === 0) {
      return [];
    }

    const notifications = recipients.map((recipient) => ({
      recipient,
      actor,
      title,
      message,
      type,
      link,
      relatedItem,
      relatedClaim
    }));

    return await Notification.insertMany(notifications);

  } catch (error) {
    console.error('Multiple notification error:', error.message);
    throw error;
  }
}


module.exports = {
  createNotification,
  notifyMultipleUsers
};