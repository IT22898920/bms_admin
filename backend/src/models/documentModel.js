const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    clientID: {
      type: mongoose.Schema.Types.ObjectId, // Reference to the Client model
      required: true,
      ref: "Client",
    },
    serviceName: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ClientServiceManagement", // Correct reference to the ClientServiceManagement model
    },

    // Store dynamic form data based on field IDs
    formData: {
      type: Map,
      of: mongoose.Schema.Types.Mixed, // Store mixed data types (string, number, file, etc.)
      required: true,
    },

    status: {
      type: String,
      enum: ["Pending", "Rejected", "Corrected", "Verified"],
      default: "Pending", // Default state is Pending
    },

    timelineStatus: {
      type: String,
      enum: ["Collecting", "Screening", "Processing", "Done"],
      default: "Collecting", // Default timeline status
    },

    // Optional: Add rejection reason and corrections if needed
    adminRemarks: {
      rejectionReason: { type: String, required: false }, // Only required if rejected
      description: { type: String, required: false }, // Optional admin feedback
    },

    corrections: {
      type: [String], // List of fields corrected by the client
      default: [],
    },

    missingFields: {
      type: [String], // List of missing fields identified by the admin
      default: [],
    },

    isVerified: {
      type: Boolean, // Tracks if the document is verified
      default: false,
    },
  },
  { timestamps: true }
);

// Middleware to hash the password before saving (if any)
documentSchema.pre("save", async function (next) {
  if (this.formData.get("password") && this.isModified("formData")) {
    const bcrypt = require("bcryptjs");
    this.formData.set(
      "password",
      await bcrypt.hash(this.formData.get("password"), 10)
    );
  }
  next();
});

// Export the Document model
module.exports = mongoose.model("Document", documentSchema);
