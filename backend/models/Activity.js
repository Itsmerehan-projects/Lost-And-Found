const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    // Person who performed the action
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    // Person affected by the action
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },

    // Related item
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      default: null
    },

    // Related claim
    claim: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Claim',
      default: null
    },

    // Preserve item information if the item is deleted
    itemName: {
      type: String,
      default: ''
    },

    itemStatus: {
      type: String,
      default: ''
    },

    // Example: Item reported, Item approved, Claim rejected
    action: {
      type: String,
      required: true,
      trim: true
    },

    details: {
      type: String,
      default: ''
    },

    // Additional tracking information
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  {
    timestamps: true
  }
);

// Improve activity history queries
activitySchema.index({ user: 1, createdAt: -1 });
activitySchema.index({ recipient: 1, createdAt: -1 });
activitySchema.index({ createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);