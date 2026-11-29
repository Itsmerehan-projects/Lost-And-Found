const express = require("express");
const router = express.Router();

const Item = require("../models/Item");
const User = require("../models/User");
const requireAuth = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const mongoose = require("mongoose");
const cloudinary = require("../config/cloudinary");

const Claim = require("../models/Claim");
const Activity = require("../models/Activity");
const Audit = require("../models/Audit");

const { logActivity } = require("../utils/activityLogger");
const {
  notifyMultipleUsers,
} = require("../utils/notificationHelper");

// Keep tracking errors separate from the main operation.
// A failed notification should not make a successfully saved item fail.
async function safelyTrack(task, label) {
  try {
    await task();
  } catch (error) {
    console.error(`${label} error:`, error.message);
  }
}

// Find approved faculty and admins who can review submissions.
async function getReviewers() {
  return User.find({
    $or: [
      { role: "admin" },
      { role: "faculty", accountStatus: "Approved" },
    ],
  }).select("_id");
}

// Extract Cloudinary public ID from an image URL
function getCloudinaryPublicId(imageUrl) {
  try {
    const url = new URL(imageUrl);
    const uploadIndex = url.pathname.indexOf("/upload/");

    if (uploadIndex === -1) {
      return null;
    }

    let publicId = url.pathname.substring(uploadIndex + 8);

    publicId = publicId.replace(/^v\d+\//, "");
    publicId = publicId.replace(/\.[^/.]+$/, "");

    return publicId || null;
  } catch (error) {
    return null;
  }
}

// Get all approved lost items
router.get("/lost", async (req, res) => {
  try {
    const items = await Item.find({
      status: "Lost",
      approvalStatus: "Approved",
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    console.error("Fetch lost items error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch lost items",
    });
  }
});

// Get all approved found items
router.get("/found", async (req, res) => {
  try {
    const items = await Item.find({
      status: "Found",
      approvalStatus: "Approved",
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });
  } catch (error) {
    console.error("Fetch found items error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to fetch found items",
    });
  }
});

// Report a lost or found item
router.post(
  "/report",
  requireAuth,
  upload.single("image"),
  async (req, res) => {
    let uploadedImagePublicId = req.file ? req.file.filename : null;

    try {
      const { name, description, location, date, status } = req.body;

      if (
        !name?.trim() ||
        !description?.trim() ||
        !location?.trim() ||
        !date ||
        !status
      ) {
        return res.status(400).json({
          message: "Please fill in all required fields",
        });
      }

      if (!["Lost", "Found"].includes(status)) {
        return res.status(400).json({
          message: "Status must be Lost or Found",
        });
      }

      const datePattern = /^\d{4}-\d{2}-\d{2}$/;

      if (!datePattern.test(date)) {
        return res.status(400).json({
          message: "Date must be in YYYY-MM-DD format",
        });
      }

      const [year, month, day] = date.split("-").map(Number);
      const validDate = new Date(year, month - 1, day);

      if (
        validDate.getFullYear() !== year ||
        validDate.getMonth() !== month - 1 ||
        validDate.getDate() !== day
      ) {
        return res.status(400).json({
          message: "Please provide a valid calendar date",
        });
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (validDate > today) {
        return res.status(400).json({
          message: "Date cannot be in the future",
        });
      }

      const item = await Item.create({
        name: name.trim(),
        description: description.trim(),
        location: location.trim(),
        date,
        status,
        owner: req.session.user.id,
        approvalStatus: "Pending",
        image: req.file ? req.file.path : "",
      });

      uploadedImagePublicId = null;

      // Record the student's activity.
      await safelyTrack(
        () =>
          logActivity({
            user: req.session.user.id,
            recipient: req.session.user.id,
            item: item._id,
            itemName: item.name,
            itemStatus: item.status,
            action: "ITEM_REPORTED",
            details: `You reported a ${item.status.toLowerCase()} item. It is waiting for review.`,
            metadata: {
              approvalStatus: "Pending",
            },
          }),
        "Item activity logging"
      );

      // Notify approved faculty and admins.
      await safelyTrack(async () => {
        const reviewers = await getReviewers();

        await notifyMultipleUsers({
          recipients: reviewers.map((reviewer) => reviewer._id),
          actor: req.session.user.id,
          title: "New item report",
          message: `A ${item.status.toLowerCase()} item "${item.name}" is waiting for review.`,
          type: "item",
          link: "/admin/items",
          relatedItem: item._id,
        });
      }, "Item reviewer notification");

      return res.status(201).json({
        success: true,
        message: "Item reported successfully. Waiting for admin approval.",
        item,
      });
    } catch (error) {
      console.error("Report item error:", error);

      if (uploadedImagePublicId) {
        try {
          await cloudinary.uploader.destroy(uploadedImagePublicId);
        } catch (cleanupError) {
          console.error(
            "Cloudinary image cleanup error:",
            cleanupError.message
          );
        }
      }

      return res.status(500).json({
        message: "Failed to report item",
      });
    }
  }
);

// Delete an item and its related records
router.delete("/:id", requireAuth, async (req, res) => {
  let session;

  try {
    const { id } = req.params;
    const user = req.session.user;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID",
      });
    }

    const item = await Item.findById(id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    const isOwner =
      item.owner && item.owner.toString() === user.id.toString();

    const isAdmin = user.role === "admin";

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this item",
      });
    }

    let imagePublicId = null;

    if (item.image && item.image.startsWith("http")) {
      imagePublicId = getCloudinaryPublicId(item.image);
    }

    session = await mongoose.startSession();

    let audit;

    await session.withTransaction(async () => {
      audit = await Audit.create(
        [
          {
            actor: user.id,
            action: "ITEM_DELETED",
            itemId: item._id,
            itemName: item.name,
            imageCleanupStatus: imagePublicId
              ? "Pending"
              : "NotRequired",
          },
        ],
        { session }
      );

      // Preserve historical activity records.
      // Remove their live references but retain item snapshots.
      await Activity.updateMany(
        { item: item._id },
        { $set: { item: null, claim: null } },
        { session }
      );

      await Claim.deleteMany({ item: item._id }, { session });

      await Item.deleteOne({ _id: item._id }, { session });
    });

    await session.endSession();
    session = null;

    let imageCleanupStatus = "NotRequired";

    if (imagePublicId) {
      try {
        const result = await cloudinary.uploader.destroy(imagePublicId);

        if (result.result === "ok" || result.result === "not found") {
          imageCleanupStatus = "Completed";
        } else {
          imageCleanupStatus = "Failed";
        }
      } catch (error) {
        console.error("Cloudinary image cleanup failed:", error.message);
        imageCleanupStatus = "Failed";
      }

      await Audit.updateOne(
        { _id: audit[0]._id },
        { $set: { imageCleanupStatus } }
      );
    }

    return res.status(200).json({
      success: true,
      message: "Item and related records deleted successfully",
      imageCleanupStatus,
    });
  } catch (error) {
    console.error("Delete item error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete item",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
});

// Submit a claim for a found item
router.post("/:id/claim", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;
    const user = req.session.user;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid item ID",
      });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please explain why you are claiming this item",
      });
    }

    const item = await Item.findOne({
      _id: id,
      status: "Found",
      approvalStatus: "Approved",
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Found item not found",
      });
    }

    if (item.owner && item.owner.toString() === user.id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot claim an item you reported",
      });
    }

    const existingClaim = await Claim.findOne({
      item: item._id,
      claimant: user.id,
      status: "Pending",
    });

    if (existingClaim) {
      return res.status(409).json({
        success: false,
        message: "You already have a pending claim for this item",
      });
    }

    const claim = await Claim.create({
      item: item._id,
      claimant: user.id,
      message: message.trim(),
    });

    // Record the student's claim activity.
    await safelyTrack(
      () =>
        logActivity({
          user: user.id,
          recipient: user.id,
          item: item._id,
          claim: claim._id,
          itemName: item.name,
          itemStatus: item.status,
          action: "CLAIM_SUBMITTED",
          details: `You submitted a claim for "${item.name}". It is waiting for review.`,
          metadata: {
            claimStatus: "Pending",
          },
        }),
      "Claim activity logging"
    );

    // Notify approved faculty and admins.
    await safelyTrack(async () => {
      const reviewers = await getReviewers();

      await notifyMultipleUsers({
        recipients: reviewers.map((reviewer) => reviewer._id),
        actor: user.id,
        title: "New item claim",
        message: `A student submitted a claim for "${item.name}".`,
        type: "claim",
        link: "/admin/claims",
        relatedItem: item._id,
        relatedClaim: claim._id,
      });
    }, "Claim reviewer notification");

    return res.status(201).json({
      success: true,
      message: "Claim submitted successfully. Waiting for admin review.",
      claim,
    });
  } catch (error) {
    console.error("Submit claim error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to submit claim",
    });
  }
});

module.exports = router;