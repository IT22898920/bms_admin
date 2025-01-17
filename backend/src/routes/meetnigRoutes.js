const express = require("express");
const authorizeRoles = require("../middlewares/roleMiddleware");
const Meeting = require("../models/meetingModel");
const asyncHandler = require("express-async-handler");
const {
  protect,
  adminOnly,
  allowManagers,
} = require("../middlewares/authhMiddleware");
const Notification = require("../models/notificationModel"); 

const router = express.Router();

// Create-meeting route
router.post(
  "/create-meeting",
  protect, // Ensure only authenticated users can access this route
  asyncHandler(async (req, res) => {
    const {
      firstName,
      lastName,
      contactNumber,
      preferredDate,
      preferredTime,
      description,
    } = req.body;

    const userEmail = req.user.email; // Automatically use the logged-in user's email
    const userId = req.user._id; // Logged-in user's ID for notification

    // Validation
    if (
      !firstName ||
      !lastName ||
      !contactNumber ||
      !preferredDate ||
      !preferredTime ||
      !description
    ) {
      res.status(400);
      throw new Error("All fields are required");
    }

    // Check for conflicting time slots
    const conflictingMeeting = await Meeting.findOne({
      preferredDate,
      preferredTime,
    });

    if (conflictingMeeting) {
      res.status(400);
      throw new Error(
        `The selected time slot (${preferredTime} on ${preferredDate}) is already full. Please choose another time.`
      );
    }

    // Create a new meeting
    const meeting = await Meeting.create({
      firstName,
      lastName,
      email: userEmail, // Assign logged-in user's email
      contactNumber,
      preferredDate,
      preferredTime,
      description,
    });

    if (meeting) {
      // Create a notification for the scheduled meeting
      const notification = await Notification.create({
        userId, // Client's user ID
        message: `Your meeting is scheduled for ${preferredDate} at ${preferredTime}.`,
      });

      if (notification) {
        res.status(201).json({
          message: "Meeting scheduled successfully and notification sent.",
          meeting,
          notification,
        });
      } else {
        res.status(201).json({
          message:
            "Meeting scheduled successfully but failed to send notification.",
          meeting,
        });
      }
    } else {
      res.status(400);
      throw new Error("Failed to schedule meeting");
    }
  })
);

// Get all meetings route for admins
router.get(
  "/all-meetings",
  protect, // Ensure the user is authenticated
  allowManagers("admin", "ScheduledMeetings"),
  asyncHandler(async (req, res) => {
    try {
      const meetings = await Meeting.find(); // Fetch all meetings
      res.status(200).json({
        message: "Meetings retrieved successfully",
        meetings,
      });
    } catch (error) {
      res.status(500);
      throw new Error("Failed to retrieve meetings");
    }
  })
);



  


module.exports = router;
