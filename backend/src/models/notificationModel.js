const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Ensure this matches the User model reference
      required: true,
    },
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: false,
    },
    complaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Complaintss",
      required: false,
    },
    message: {
      type: String,
      required: true,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
    metadata: {
      reason: { type: String },
      corrections: [{ type: String }],
      rejectionFileUrl: { type: String }, // Add rejection file URL field
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
