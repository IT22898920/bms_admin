const express = require("express");
const multer = require("multer");
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const Complaint = require("../models/complaintModel"); // Complaint model
const asyncHandler = require("express-async-handler");
const { protect, adminOnly } = require("../middlewares/authhMiddleware");
const Notification = require("../models/notificationModel"); // Import Notification model


const router = express.Router();


cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure Multer to use Cloudinary
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "complaints",
    allowed_formats: ["jpg", "jpeg", "png", "pdf", "doc", "docx"],
    resource_type: "auto", // Enables handling of non-image files
    //access_mode: "public",
  },
});

const upload = multer({ storage });


router.post(
  "/creates",
  protect, // Ensure the user is authenticated
  upload.single("fileAttachment"), // Handle file upload
  asyncHandler(async (req, res) => {
    const {
      firstName,
      lastName,
      email,
      contactNumber,
      complaintSubject,
      complaintDetails,
    } = req.body;

    if (
      !firstName ||
      !lastName ||
      !email ||
      !contactNumber ||
      !complaintSubject ||
      !complaintDetails
    ) {
      res.status(400);
      throw new Error("All fields are required");
    }

    const fileAttachment = req.file ? req.file.path : null;

    // Create the complaint
    const complaint = await Complaint.create({
      firstName,
      lastName,
      email,
      contactNumber,
      complaintSubject,
      complaintDetails,
      fileAttachment,
    });

    if (complaint) {
      // Create a notification for the client
      const notification = new Notification({
        userId: req.user._id, // Assuming the logged-in user is submitting the complaint
        documentId: complaint._id, // Complaint ID as the associated document
        message: `Your compliance complaint regarding "${complaintSubject}" has been submitted successfully.`,
      });
      await notification.save();

      res.status(201).json({
        message: "Complaint created successfully",
        data: complaint,
      });
    } else {
      res.status(400);
      throw new Error("Failed to create complaint");
    }
  })
);








// Default status mapping for specific complaint subjects
// const defaultStatusMapping = {
//   "KYC Management": "pending",
//   "BRN Tracking": "pending",
//   "Compliance Documentation": "pending",
//   // "Regulatory Monitoring" has no default status
// };

// // POST route to create a new complaint
// router.post(
//   "/submit-complaint",
//   verifyToken,
//   authorizeRoles("user"),
//   upload.single("fileAttachment"),
//   async (req, res) => {
//     try {
//       const {
//         firstName,
//         lastName,
//         email,
//         contactNumber,
//         complaintSubject,
//         complaintDetails,
//       } = req.body;

//       // Validate the complaintSubject
//       const validSubjects = Object.keys(defaultStatusMapping);
//       if (
//         !validSubjects.includes(complaintSubject) &&
//         complaintSubject !== "Regulatory Monitoring"
//       ) {
//         return res
//           .status(400)
//           .json({ message: "Invalid complaint subject provided" });
//       }

//       // Determine default status (exclude for Regulatory Monitoring)
//       const status =
//         complaintSubject === "Regulatory Monitoring"
//           ? undefined
//           : defaultStatusMapping[complaintSubject];

//       // Save file path from Cloudinary (if file is uploaded)
//       const fileAttachment = req.file ? req.file.path : null;

//       // Create a new complaint
//       const complaint = new Complaint({
//         firstName,
//         lastName,
//         email,
//         contactNumber,
//         complaintSubject,
//         complaintDetails,
//         fileAttachment,
//         ...(status && { status }), // Only include status if it's defined
//       });

//       await complaint.save();

//       res.status(201).json({
//         message: "Complaint created successfully",
//         complaint: {
//           firstName,
//           lastName,
//           email,
//           contactNumber,
//           complaintSubject,
//           complaintDetails,
//           fileAttachment,
//           //status: status  // If no status defined
//         },
//       });
//     } catch (error) {
//       console.error(error);
//       res.status(500).json({ message: "Failed to create complaint", error });
//     }
//   }
// );

// // GET route to fetch all complaints
// router.get("/all-complaint", async (req, res) => {
//   try {
//     const complaints = await Complaint.find();
//     res.status(200).json(complaints);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Failed to fetch complaints", error });
//   }
// });

// // GET route to fetch a single complaint by ID
// router.get("/complaint-id/:id", async (req, res) => {
//   try {
//     const complaint = await Complaint.findById(req.params.id);
//     if (!complaint) {
//       return res.status(404).json({ message: "Complaint not found" });
//     }
//     res.status(200).json(complaint);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: "Failed to fetch complaint", error });
//   }
// });


router.get("/filter/:subject", protect,adminOnly, async (req, res) => {
  try {
    const subject = req.params.subject;

    // Validate the subject
    const validSubjects = [
      "KYC Management",
      "BRN Tracking",
      "Compliance Documentation",
      "Regulatory Monitoring",
    ];

    if (!validSubjects.includes(subject)) {
      return res
        .status(400)
        .json({ message: "Invalid complaint subject provided" });
    }

    // Fetch complaints matching the subject
    const complaints = await Complaint.find({ complaintSubject: subject });

    if (complaints.length === 0) {
      return res
        .status(404)
        .json({ message: `No complaints found for ${subject}` });
    }

    // Only return the desired fields: firstName, email, contactNumber, complaintSubject, and status
    const result = complaints.map((complaint) => ({
      firstName: complaint.firstName,
      email: complaint.email,
      contactNumber: complaint.contactNumber,
      complaintSubject: complaint.complaintSubject,
      complaintDetails: complaint.complaintDetails,
      fileAttachment: complaint.fileAttachment,

      status: complaint.status || "No default status", // In case no status is assigned
    }));

    res.status(200).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch complaints", error });
  }
});
const createComplaintNotification = async (userId, complaintId) => {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    throw new Error("Complaint not found");
  }

  const notification = new Notification({
    userId,
    complaintId,
    message: `Your compliance complaint with the subject "${complaint.complaintSubject}" has been submitted successfully.`,
  });

  await notification.save();
  return notification;
};
module.exports = router;
