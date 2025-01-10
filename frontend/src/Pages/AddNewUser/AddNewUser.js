import React, { useState } from "react";
import axios from "axios";
import { message } from "antd"; // For success/error messages
import "./AddNewUser.css";

const AddNewUser = () => {
  const [formData, setFormData] = useState({
    email: "",
    taskDescription: "",
    startDate: "",
    dueDate: "",
    priority: "",
  });

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target; // Correctly destructure `name`
    setFormData({ ...formData, [name]: value }); // Update state
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate all required fields
    if (
      !formData.email ||
      !formData.taskDescription ||
      !formData.startDate ||
      !formData.dueDate ||
      !formData.priority
    ) {
      message.error("All fields are required");
      return;
    }

    try {
      // Send POST request to the backend
      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/api/roles-task/create-role-task`,
        formData,
        { withCredentials: true }
      );
      message.success(response.data.message); // Success message
      setFormData({
        email: "",
        taskDescription: "",
        startDate: "",
        dueDate: "",
        priority: "",
      }); // Reset form
    } catch (error) {
      message.error(
        error.response?.data?.message || "Failed to assign the task. Try again."
      );
    }
  };

  return (
    <div className="add-new-user">
      <div className="client-management-header">
        <h1>Assign Task</h1>
        <p>Business Management System / User Management</p>
      </div>
      <div className="assignment-form">
        <h2>Assignment Form</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">
              User Email<span>*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-control"
              placeholder="Enter user email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="taskDescription">
              Task Description<span>*</span>
            </label>
            <textarea
              id="taskDescription"
              name="taskDescription"
              className="form-control"
              placeholder="Enter task description"
              rows="3"
              value={formData.taskDescription}
              onChange={handleChange}
              required
            ></textarea>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startDate">
                Start Date<span>*</span>
              </label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                className="form-control"
                value={formData.startDate}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="dueDate">
                Due Date<span>*</span>
              </label>
              <input
                type="date"
                id="dueDate"
                name="dueDate"
                className="form-control"
                value={formData.dueDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="priority">
              Priority Level<span>*</span>
            </label>
            <select
              id="priority"
              name="priority"
              className="form-control"
              value={formData.priority}
              onChange={handleChange}
              required
            >
              <option value="">Select priority</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Assign Task
            </button>
            <button
              type="button"
              className="btn btn-light"
              onClick={() =>
                setFormData({
                  email: "",
                  taskDescription: "",
                  startDate: "",
                  dueDate: "",
                  priority: "",
                })
              }
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddNewUser;
