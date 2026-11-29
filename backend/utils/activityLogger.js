const Activity = require('../models/Activity');
const Audit = require('../models/Audit');

// Record an activity
async function logActivity({
  user = null,
  recipient = null,
  item = null,
  claim = null,
  itemName = '',
  itemStatus = '',
  action,
  details = '',
  metadata = {}
}) {
  try {
    const activity = await Activity.create({
      user,
      recipient,
      item,
      claim,
      itemName,
      itemStatus,
      action,
      details,
      metadata
    });

    return activity;

  } catch (error) {
    console.error('Activity logging error:', error.message);
    throw error;
  }
}


// Record an administrative audit
async function logAudit({
  actor = null,
  action,
  itemId = null,
  itemName = '',
  claimId = null,
  targetUser = null,
  details = '',
  imageCleanupStatus = 'NotRequired'
}) {
  try {
    const audit = await Audit.create({
      actor,
      action,
      itemId,
      itemName,
      claimId,
      targetUser,
      details,
      imageCleanupStatus
    });

    return audit;

  } catch (error) {
    console.error('Audit logging error:', error.message);
    throw error;
  }
}

module.exports = {
  logActivity,
  logAudit
};