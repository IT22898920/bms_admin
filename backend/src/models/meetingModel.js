const mongoose = require("mongoose");

const meetingSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
  },
  contactNumber: {
    type: String,
    required: true,
    trim: true,
  },
  preferredDate: {
    type: Date,
    required: true,
  },
  preferredTime: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  meetingType: {
    type: String,
    enum: ["Google Meet", "Over the Phone"], // Only allows these two options
    required: true, // Making it mandatory
  },
});

module.exports = mongoose.model("Meeting", meetingSchema);
