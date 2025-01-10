const express = require("express");
const verifyToken = require("../middlewares/authMiddleware");
const authorizeRoles = require("../middlewares/roleMiddleware");
const RolesTask = require("../models/asignRole&TaskModel");  
const User = require("../models/userModel");
const router = express.Router();
const asyncHandler = require("express-async-handler");
const { protect, adminOnly } = require("../middlewares/authhMiddleware");

// Middleware to check if there is already a super-admin
// const checkSuperAdmin = async (req, res, next) => {
//   try {
//     const superAdmin = await User.findOne({ role: "admin" });

//     // Ensure that only one super-admin exists
//     if (superAdmin) {
//       next();
//     } else {
//       return res.status(500).json({ message: "Super-admin not found." });
//     }
//   } catch (error) {
//     return res
//       .status(500)
//       .json({ message: "Error checking super-admin.", error: error.message });
//   }
// };

// Add Sub-Admin by ID
// router.post(
//   "/post",
//   verifyToken,
//   authorizeRoles("admin"),
//   checkSuperAdmin,
//   async (req, res) => {
//     try {
//       const { name, roles, taskDescription, startDate, dueDate, priority } =
//         req.body;

//       // Validate required fields
//       if (
//         !name ||
//         !roles ||
//         !taskDescription ||
//         !startDate ||
//         !dueDate ||
//         !priority
//       ) {
//         return res.status(400).json({ message: "All fields are required." });
//       }

//       // Validate roles array
//       const ALLOWED_ROLES = ["compiler", "editor", "viewer"];
//       if (
//         !Array.isArray(roles) ||
//         roles.length === 0 ||
//         !roles.every((role) => ALLOWED_ROLES.includes(role)) ||
//         new Set(roles).size !== roles.length
//       ) {
//         return res
//           .status(400)
//           .json({ message: "Invalid or duplicate roles provided." });
//       }

//       // Validate start and due dates
//       if (new Date(startDate) > new Date(dueDate)) {
//         return res
//           .status(400)
//           .json({ message: "Start date cannot be after due date." });
//       }

//       // Ensure task description is unique
//       const existingSubAdmin = await SubAdmin.findOne({ taskDescription });
//       if (existingSubAdmin) {
//         return res.status(400).json({
//           message: "Task description already assigned to another sub-admin.",
//         });
//       }

//       // Create a new sub-admin
//       const subAdmin = new SubAdmin({
//         name,
//         roles,
//         taskDescription,
//         startDate,
//         dueDate,
//         priority,
//       });

//       await subAdmin.save();
//       res.status(201).json({
//         status: "success",
//         message: "Sub-admin created successfully.",
//         data: { subAdmin },
//       });
//     } catch (error) {
//       res.status(500).json({
//         status: "error",
//         message: "An unexpected error occurred.",
//         error: error.message,
//       });
//     }
//   }
// );

// POST route to assign a role and task
// router.post(
//   "/post",
//   verifyToken,
//   authorizeRoles("admin"),
//   async (req, res) => {
//     try {
//       const { name, roles, taskDescription, startDate, dueDate, priority } =
//         req.body;

//       // Validate required fields
//       if (!name || !roles || !taskDescription || !startDate || !dueDate || !priority) {
//         return res.status(400).json({ message: "All fields are required." });
//       }

//       // Validate roles array
//       const ALLOWED_ROLES = ["compiler", "editor", "viewer"];
//       if (
//         !Array.isArray(roles) ||
//         roles.length === 0 ||
//         !roles.every((role) => ALLOWED_ROLES.includes(role)) ||
//         new Set(roles).size !== roles.length
//       ) {
//         return res.status(400).json({ message: "Invalid or duplicate roles provided." });
//       }

//       // Validate start and due dates
//       if (new Date(startDate) > new Date(dueDate)) {
//         return res.status(400).json({ message: "Start date cannot be after due date." });
//       }

//       // Ensure task description is unique
//       const existingTask = await RolesTask.findOne({ taskDescription });
//       if (existingTask) {
//         return res
//           .status(400)
//           .json({ message: "Task description already assigned to another user." });
//       }

//       // Create a new role task
//       const rolesTask = new RolesTask({
//         name,
//         roles,
//         taskDescription,
//         startDate,
//         dueDate,
//         priority,
//       });

//       await rolesTask.save();

//       res.status(201).json({
//         status: "success",
//         message: "Role and task assigned successfully.",
//         data: rolesTask,
//       });
//     } catch (error) {
//       res.status(500).json({
//         status: "error",
//         message: "An unexpected error occurred.",
//         error: error.message,
//       });
//     }
//   }
// );


router.post(
  "/create-role-task",
  protect, // Ensure the user is authenticated
  adminOnly, // Only allow admin users to create roles and tasks
  asyncHandler(async (req, res) => {
    const { email, taskDescription, startDate, dueDate, priority } =
      req.body;

    // Validation
    if (
      !email ||
      !taskDescription ||
      !startDate ||
      !dueDate ||
      !priority
    ) {
      res.status(400);
      throw new Error("All fields are required");
    }

    // Create a new Role & Task
    const roleTask = await RolesTask.create({
      email,
      taskDescription,
      startDate,
      dueDate,
      priority,
    });

    if (roleTask) {
      res.status(201).json({
        message: "Role & Task created successfully",
        roleTask,
      });
    } else {
      res.status(400);
      throw new Error("Failed to create Role & Task");
    }
  })
);



// Get All Roles & Tasks
router.get(
  "/get-all-role-tasks",
  protect, // Ensure the user is authenticated
  adminOnly, // Restrict access to admin users
  asyncHandler(async (req, res) => {
    try {
      const roleTasks = await RolesTask.find(); // Retrieve all documents from the Roles&Task collection
      res.status(200).json({
        message: "Roles & Tasks retrieved successfully",
        data: roleTasks,
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to retrieve roles & tasks",
        error: error.message,
      });
    }
  })
);

// Delete Role & Task by ID
router.delete(
  "/delete-role-task/:id",
  protect, // Ensure the user is authenticated
  adminOnly, // Restrict access to admin users
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    try {
      const roleTask = await RolesTask.findById(id);

      if (!roleTask) {
        res.status(404);
        throw new Error("Role & Task not found");
      }

      await roleTask.deleteOne(); // Delete the document
      res.status(200).json({
        message: "Role & Task deleted successfully",
      });
    } catch (error) {
      res.status(500).json({
        message: "Failed to delete Role & Task",
        error: error.message,
      });
    }
  })
);



router.put(
  "/update-role-task/:id",
  protect, // Ensure authentication
  adminOnly, // Only admin can update
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { email,  taskDescription, startDate, dueDate, priority } =
      req.body;

    const roleTask = await RolesTask.findById(id);

    if (!roleTask) {
      res.status(404);
      throw new Error("Role & Task not found");
    }

    roleTask.email = email || roleTask.email;
    roleTask.taskDescription = taskDescription || roleTask.taskDescription;
    roleTask.startDate = startDate || roleTask.startDate;
    roleTask.dueDate = dueDate || roleTask.dueDate;
    roleTask.priority = priority || roleTask.priority;

    const updatedRoleTask = await roleTask.save();
    res
      .status(200)
      .json({
        message: "Role & Task updated successfully",
        data: updatedRoleTask,
      });
  })
);





















// Retrieve Sub-Admin by ID
// router.get(
//   "/retrieve/:id",
//   verifyToken,
//   authorizeRoles("admin"),
//   async (req, res) => {
//     try {
//       const { id } = req.params;

//       // Retrieve a specific sub-admin by ID
//       const subAdmin = await SubAdmin.findById(id);

//       if (!subAdmin) {
//         return res.status(404).json({ message: "Sub-admin not found." });
//       }

//       res
//         .status(200)
//         .json({ message: "Sub-admin retrieved successfully.", subAdmin });
//     } catch (error) {
//       res.status(500).json({ message: "Server error.", error: error.message });
//     }
//   }
// );

// Retrieve All Sub-Admins
// router.get(
//   "/retrieve-all",
//   verifyToken,
//   authorizeRoles("admin"),
//   async (req, res) => {
//     try {
//       const { page = 1, limit = 10 } = req.query;

//       // Retrieve only specific fields
//       const subAdmins = await SubAdmin.find()
//         .select("name roles startDate dueDate priority") // Select only the required fields
//         .skip((page - 1) * limit)
//         .limit(Number(limit));

//       const total = await SubAdmin.countDocuments();
//       res.status(200).json({
//         status: "success",
//         message: "Sub-admins retrieved successfully.",
//         data: {
//           subAdmins,
//           total,
//           page,
//           totalPages: Math.ceil(total / limit),
//         },
//       });
//     } catch (error) {
//       res.status(500).json({ message: "Server error.", error: error.message });
//     }
//   }
// );

// Update Sub-Admin by ID
// router.put(
//   "/update/:id",
//   verifyToken,
//   authorizeRoles("admin"),
//   async (req, res) => {
//     try {
//       const { id } = req.params;
//       const { name, roles, taskDescription, startDate, dueDate, priority } =
//         req.body;

//       // Check if sub-admin exists
//       const subAdmin = await SubAdmin.findById(id);
//       if (!subAdmin) {
//         return res.status(404).json({ message: "Sub-admin not found." });
//       }

//       // Validate required fields
//       if (
//         !name ||
//         !roles ||
//         !taskDescription ||
//         !startDate ||
//         !dueDate ||
//         !priority
//       ) {
//         return res.status(400).json({ message: "All fields are required." });
//       }

//       // Validate roles array
//       const ALLOWED_ROLES = ["compiler", "editor", "viewer"];
//       if (
//         !Array.isArray(roles) ||
//         roles.length === 0 ||
//         !roles.every((role) => ALLOWED_ROLES.includes(role)) ||
//         new Set(roles).size !== roles.length
//       ) {
//         return res
//           .status(400)
//           .json({ message: "Invalid or duplicate roles provided." });
//       }

//       // Validate start and due dates
//       if (new Date(startDate) > new Date(dueDate)) {
//         return res
//           .status(400)
//           .json({ message: "Start date cannot be after due date." });
//       }

//       // Ensure task description is unique (exclude current sub-admin)
//       const existingSubAdmin = await SubAdmin.findOne({
//         taskDescription,
//         _id: { $ne: id },
//       });
//       if (existingSubAdmin) {
//         return res.status(400).json({
//           message: "Task description already assigned to another sub-admin.",
//         });
//       }

//       // Update the sub-admin
//       subAdmin.name = name;
//       subAdmin.roles = roles;
//       subAdmin.taskDescription = taskDescription;
//       subAdmin.startDate = startDate;
//       subAdmin.dueDate = dueDate;
//       subAdmin.priority = priority;

//       await subAdmin.save();

//       res.status(200).json({
//         status: "success",
//         message: "Sub-admin updated successfully.",
//         data: { subAdmin },
//       });
//     } catch (error) {
//       res.status(500).json({
//         status: "error",
//         message: "An unexpected error occurred.",
//         error: error.message,
//       });
//     }
//   }
// );

// // Delete Sub-Admin by ID
// router.delete(
//   "/delete/:id",
//   verifyToken,
//   authorizeRoles("admin"),
//   async (req, res) => {
//     try {
//       const { id } = req.params;

//       // Check if sub-admin exists
//       const subAdmin = await SubAdmin.findById(id);
//       if (!subAdmin) {
//         return res.status(404).json({ message: "Sub-admin not found." });
//       }

//       // Delete the sub-admin
//       await SubAdmin.findByIdAndDelete(id);

//       res.status(200).json({
//         status: "success",
//         message: "Sub-admin deleted successfully.",
//       });
//     } catch (error) {
//       res.status(500).json({
//         status: "error",
//         message: "An unexpected error occurred.",
//         error: error.message,
//       });
//     }
//   }
// );

module.exports = router;
