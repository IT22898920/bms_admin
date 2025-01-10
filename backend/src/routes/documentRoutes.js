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
        password,
        sliderValue,
        renewalPreferences, // Added field
      } = req.body;

      // Automatically set ClientID from logged-in user
      const clientID = req.user._id;

      // Initialize the hashedPassword variable
      let hashedPassword;

      // Hash the password if provided
      if (password) {
        hashedPassword = await bcrypt.hash(password, 10);
      }

      // Construct the document object dynamically
      const documentData = {
        ClientID: clientID,
        singleTextLine,
        number,
        email,
        paragraphText,
        name,
        phone,
        address,
        date,
        url,
        sliderValue,
        renewalPreferences:
          renewalPreferences === "true" || renewalPreferences === true, // Explicitly cast to boolean
      };

      // Add the hashed password only if it exists
      if (hashedPassword) {
        documentData.password = hashedPassword;
      }

      // Add documentAttach only if a file is uploaded
      if (req.file) {
        documentData.documentAttach = req.file.path;
      }

      const document = new Document(documentData);

      const savedDocument = await document.save();

      res.status(201).json({
        success: true,
        message: "Document created successfully",
        document: savedDocument,
      });
    } catch (error) {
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
    const { page = 1, limit = 10, serviceName, status } = req.query;

    // Construct the query object based on provided filters
    const query = {};
    if (serviceName) query.serviceName = serviceName; // Assumes serviceName filter is provided as an ID
    if (status) query.status = status;

    // Fetch documents with pagination, populating ClientID and serviceName fields
    const documents = await Document.find(query)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .populate("ClientID", "name email") // Populate ClientID with name and email fields
      .populate("serviceName", "name"); // Populate serviceName with the name field

    // Filter out null or undefined fields for each document
    const filteredDocuments = documents.map((doc) => {
      const filteredDoc = {};
      Object.entries(doc._doc).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          filteredDoc[key] = value;
        }
      });
      return filteredDoc;
    });

    // Send the response with filtered documents and metadata
    res.status(200).json({
      success: true,
      documents: filteredDocuments,
      currentPage: page,
      totalDocuments: await Document.countDocuments(query),
    });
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
router.get(
  "/renewal-preferences-true",
  protect, // Middleware to verify user token
  asyncHandler(async (req, res) => {
    try {
      const documents = await Document.find({ renewalPreferences: true });

      if (!documents || documents.length === 0) {
        return res.status(404).json({
          success: false,
          message: "No documents found with renewalPreferences set to true",
        });
      }

      res.status(200).json({
        success: true,
        documents,
      });
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({
        success: false,
        message: "An error occurred while fetching the documents",
        error: error.message,
      });
    }
  })
);



module.exports = router;
