const mongoose = require('mongoose');

const auditSchema = new mongoose.Schema(
  {
    // Admin or faculty member who performed the action
    actor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    // Action performed
    action: {
      type: String,
      required: true,
      trim: true
    },

    // Related item
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      default: null
    },

    // Preserve item name even if item is deleted
    itemName: {
      type: String,
      default: ''
    },

    // Related claim
    claimId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Claim',
      default: null
    },

    // User affected by the action
    targetUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    // Additional information
    details: {
      type: String,
      default: ''
    },

    // Image cleanup tracking
    imageCleanupStatus: {
      type: String,
      enum: [
        'NotRequired',
        'Pending',
        'Completed',
        'Failed'
      ],
      default: 'NotRequired'
    }
  },
  {
    timestamps: true
  }
);

// Improve audit log queries
auditSchema.index({ actor: 1, createdAt: -1 });
auditSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Audit', auditSchema);