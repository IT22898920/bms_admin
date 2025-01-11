const express = require("express");
const asyncHandler = require("express-async-handler");
const Notification = require("../models/notificationModel");
const { protect } = require("../middlewares/authhMiddleware");

const router = express.Router();

// Define routes
router.get(
  "/",
  protect,
  asyncHandler(async (req, res) => {
    const notifications = await Notification.find({
      userId: req.user._id,
    }).sort({
      createdAt: -1,
    });
    res.status(200).json({ success: true, notifications });
  })
);

router.put(
  "/:id",
  protect,
  asyncHandler(async (req, res) => {
    const notification = await Notification.findById(req.params.id);
    if (!notification) {
      return res
        .status(404)
        .json({ success: false, message: "Notification not found" });
    }
    notification.isRead = true;
    await notification.save();
    res
      .status(200)
      .json({ success: true, message: "Notification marked as read" });
  })
);

// Export the router
module.exports = router;
