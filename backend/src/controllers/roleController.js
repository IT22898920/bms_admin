const asyncHandler = require("express-async-handler");
const Role = require("../models/Role");

// Create a Role
const createRole = asyncHandler(async (req, res) => {
  const { name} = req.body;

  if (!name) {
    res.status(400);
    throw new Error("Role name is required");
  }

  const roleExists = await Role.findOne({ name });

  if (roleExists) {
    res.status(400);
    throw new Error("Role already exists");
  }

  const role = await Role.create({ name });

  res.status(201).json({
    success: true,
    message: "Role created successfully",
    data: role,
  });
});

// Get All Roles
const getRoles = asyncHandler(async (req, res) => {
  const roles = await Role.find();
  res.status(200).json({
    success: true,
    message: "Roles retrieved successfully",
    data: roles,
  });
});

// Delete a Role
const deleteRole = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const role = await Role.findById(id);

  if (!role) {
    res.status(404);
    throw new Error("Role not found");
  }

  await role.deleteOne();

  res.status(200).json({
    success: true,
    message: "Role deleted successfully",
  });
});
const updateRole = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  if (!name) {
    res.status(400);
    throw new Error("Role name is required");
  }

  const role = await Role.findById(id);

  if (!role) {
    res.status(404);
    throw new Error("Role not found");
  }

  role.name = name;
  await role.save();

  res.status(200).json({
    message: "Role updated successfully",
    data: role,
  });
});

module.exports = {
  createRole,
  getRoles,
  deleteRole,
  updateRole,
};
