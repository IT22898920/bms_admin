const mongoose = require("mongoose");

const rolesTaskSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
    },
    // roles: {
    //   type: [String], // Array of roles
    //   required: true,
    //   enum: ["a", "b", "c"], // Replace with your roles
    // },
    taskDescription: {
      type: String,
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    dueDate: {
      type: Date,
      required: true,
    },
    priority: {
      type: String,
      required: true,
      enum: ["High", "Medium", "Low"],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Roles&Task", rolesTaskSchema);
