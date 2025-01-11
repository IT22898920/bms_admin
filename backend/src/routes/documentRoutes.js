const express = require("express");
const multer = require("multer");
const mongoose = require("mongoose");
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const Document = require("../models/documentModel");
const verifyToken = require("../middlewares/authMiddleware");
const authorizeRoles = require("../middlewares/roleMiddleware");
const asyncHandler = require("express-async-handler");
const { protect, adminOnly } = require("../middlewares/authhMiddleware");
const bcrypt = require("bcryptjs");
const Notification = require("../models/notificationModel");

const router = express.Router();

// Configure Cloudinary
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
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // Max file size 5MB
  },
});

router.post(
  "/create",
  protect, // Middleware to verify user token
  upload.single("documentAttach"), // Middleware for file upload
  asyncHandler(async (req, res) => {
    try {
      // Extract data from the request body
      const {
        singleTextLine,
        number,
        email,
        paragraphText,
        name,
        phone,
        address,
        date,
        url,
        password, // Password can be included in the request as an empty string
        renewalPreferences, // Added renewalPreferences
      } = req.body;

      // Automatically set ClientID from the logged-in user
      const clientID = req.user._id;

      // Initialize hashedPassword variable
      let hashedPassword;

      // Hash the password only if it is provided and not empty
      if (password && password.trim() !== "") {
        hashedPassword = await bcrypt.hash(password, 10);
      }

      // Construct the formData object dynamically
      const formData = {
        singleTextLine,
        number,
        email,
        paragraphText,
        name,
        phone,
        address,
        date,
        url,
        renewalPreferences:
          renewalPreferences === "true" || renewalPreferences === true, // Cast to boolean
        password: password === "" ? "" : hashedPassword || undefined, // Store hashed password if provided
        documentAttach: req.file ? req.file.path : undefined, // Include file path if a file is uploaded
      };

      // Remove undefined fields from formData (optional)
      Object.keys(formData).forEach(
        (key) => formData[key] === undefined && delete formData[key]
      );

      // Construct the full document data
      const documentData = {
        clientID,
        formData,
        status: "Pending", // Default status
        missingFields: [], // Empty array for missing fields; Admin will populate this later
      };

      // Create and save the document
      const document = new Document(documentData);
      const savedDocument = await document.save();

      // Respond with success
      res.status(201).json({
        success: true,
        message: "Document created successfully",
        document: savedDocument,
      });
    } catch (error) {
      // Log the error and respond with failure
      console.error("Error creating document:", error);
      res.status(500).json({
        success: false,
        message: "An error occurred while creating the document",
        error: error.message,
      });
    }
  })
);














router.get(
  "/all-document",
  protect,
  asyncHandler(async (req, res) => {
    try {
      // Construct the query object (add filters here if needed)
      const query = {};

      // Fetch all documents and populate required fields
      const documents = await Document.find(query)
        .populate("clientID", "name email") // Populate ClientID with name and email fields
        .populate("serviceName", "name"); // Populate serviceName with the name field

      // Count total documents matching the query
      const totalDocuments = await Document.countDocuments(query);

      res.status(200).json({
        success: true,
        documents,
        totalDocuments, // Total number of documents
      });
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({
        success: false,
        message: "An error occurred while fetching documents",
        error: error.message,
      });
    }
  })
);








// Delete a document
router.delete(
  "/delete-document/:id",
  protect, // Middleware to verify user token
  adminOnly, // Middleware to verify admin privileges
  asyncHandler(async (req, res) => {
    try {
      const { id } = req.params;

      // Validate the ID format
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid document ID format",
        });
      }

      const document = await Document.findById(id);

      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Document not found",
        });
      }

      // If the document has an attachment, delete it from Cloudinary
      if (document.documentAttach) {
        const publicId = document.documentAttach.split("/").pop().split(".")[0];

        // Determine the resource type based on the document type
        const resourceType = document.documentAttach.match(
          /\.(jpg|jpeg|png|gif)$/
        )
          ? "image"
          : "raw";

        await cloudinary.uploader.destroy(publicId, {
          resource_type: resourceType,
        });
      }

      // Use deleteOne() to remove the document from the database
      await document.deleteOne();

      res.status(200).json({
        success: true,
        message: "Document deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({
        success: false,
        message: "An error occurred while deleting the document",
        error: error.message,
      });
    }
  })
);



// Get a document by ID
router.get(
  "/document-id/:id",
  protect, // Middleware to verify user token
  asyncHandler(async (req, res) => {
    try {
      const document = await Document.findById(req.params.id);

      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Document not found",
        });
      }

      res.status(200).json({
        success: true,
        document,
      });
    } catch (error) {
      console.error("Error fetching document by ID:", error);
      res.status(500).json({
        success: false,
        message: "An error occurred while fetching the document",
        error: error.message,
      });
    }
  })
);


// Get all documents where renewalPreferences is true
// Get all documents where renewalPreferences is true
router.get(
  "/renewal-preferences-true",
  protect, // Middleware to verify user token
  asyncHandler(async (req, res) => {
    try {
      // Fetch documents with renewalPreferences set to true and populate ClientID
      const documents = await Document.find({
        "formData.renewalPreferences": true,
      }).populate("clientID", "name email"); // Populate clientID with name and email fields

      // Check if any documents were found
      if (!documents || documents.length === 0) {
        return res.status(404).json({
          success: false,
          message: "No documents found with renewalPreferences set to true",
        });
      }

      // Respond with the retrieved documents
      res.status(200).json({
        success: true,
        documents,
      });
    } catch (error) {
      console.error("Error fetching documents:", error.message);
      res.status(500).json({
        success: false,
        message: "An error occurred while fetching the documents",
        error: error.message,
      });
    }
  })
);


const sendNotificationToClient = async (
  userId,
  documentId,
  message,
  reason,
  corrections
) => {
  try {
    // Create a new notification
    const notification = new Notification({
      userId, // Client's ID
      documentId, // Related Document ID
      message, // Notification message
      metadata: {
        reason,
        corrections,
      },
    });

    await notification.save();
    console.log("Notification sent successfully");
  } catch (error) {
    console.error("Error sending notification:", error.message);
  }
};

// Verify or Reject a Document
router.put(
  "/verify-document/:id",
  protect, // Middleware to ensure user is authenticated
  adminOnly, // Middleware to ensure user is an admin
  asyncHandler(async (req, res) => {
    try {
      const { id } = req.params; // Document ID
      const { status, rejectionReason, corrections } = req.body; // Data from request body

      // Validate the document ID
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid document ID format.",
        });
      }

      // Find the document and populate client details
      const document = await Document.findById(id).populate("clientID");
      if (!document) {
        return res.status(404).json({
          success: false,
          message: "Document not found.",
        });
      }

      // Handle "Verified" status
      if (status === "Verified") {
        document.status = "Verified";
        document.isVerified = true;

        await document.save();

        // Create a notification for the client
        const notification = new Notification({
          userId: document.clientID._id, // Client ID
          documentId: document._id, // Document ID
          message: "Your document has been successfully verified.",
          status: "Verified", // Add status for frontend use
        });
        await notification.save();

        return res.status(200).json({
          success: true,
          message: "Document verified, and client notified successfully.",
          document,
        });
      }

      // Handle "Rejected" status
      if (status === "Rejected") {
        // Validate rejection details
        if (!rejectionReason || !Array.isArray(corrections) || corrections.length === 0) {
          return res.status(400).json({
            success: false,
            message:
              "Rejection reason and a list of corrections are required for rejection.",
          });
        }

        document.status = "Rejected";
        document.isVerified = false;
        document.adminRemarks = { rejectionReason };
        document.corrections = corrections;

        await document.save();

        // Create a notification for the client
        const notification = new Notification({
          userId: document.clientID._id, // Client ID
          documentId: document._id, // Document ID
          message: `Your document has been rejected. Reason: ${rejectionReason}`,
          status: "Rejected", // Add status for frontend use
        });
        await notification.save();

        return res.status(200).json({
          success: true,
          message: "Document rejected, and client notified successfully.",
          document,
        });
      }

      // If the status is neither "Verified" nor "Rejected"
      return res.status(400).json({
        success: false,
        message:
          "Invalid status. Only 'Verified' and 'Rejected' are supported.",
      });
    } catch (error) {
      console.error("Error verifying/rejecting document:", error);
      return res.status(500).json({
        success: false,
        message: "An error occurred while processing the document.",
      });
    }
  })
);



router.put(
  "/submit-corrections/:id",
  protect,
  asyncHandler(async (req, res) => {
    try {
      const { id } = req.params;
      const { formData } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid document ID" });
      }

      const document = await Document.findById(id);

      if (!document || document.status !== "Rejected") {
        return res
          .status(404)
          .json({ success: false, message: "Rejected document not found" });
      }

      Object.assign(document.formData, formData);
      document.status = "Corrected";
      document.adminRemarks = {};
      document.corrections = [];

      await document.save();

      res.status(200).json({
        success: true,
        message: "Corrections submitted successfully",
        document,
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  })
);




module.exports = router;
