import React from "react";
import {
  DownloadOutlined,
  FilterOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import "./UserActivityLog.css";

const UserActivityLog = () => {
  // Sample data for the user activity log
  const activityLog = [
    {
      action: "Updated Compliance Doc",
      user: "John Smith",
      dateTime: "2024-12-01 10:30 AM",
      details: "Edited KYC for XYZ Corp.",
    },
    {
      action: "Updated Compliance Doc",
      user: "Jane Doe",
      dateTime: "2024-12-02 9:00 AM",
      details: "Added ABC Corp.",
    },
    {
      action: "Created New Client",
      user: "Mark Johnson",
      dateTime: "2024-12-01 11:45 AM",
      details: "Added ABC Corp.",
    },
    {
      action: "Created New Client",
      user: "Mark Johnson",
      dateTime: "2024-12-01 11:45 AM",
      details: "Added ABC Corp.",
    },
    {
      action: "Assigned Task",
      user: "Mark Johnson",
      dateTime: "2024-12-01 11:45 AM",
      details: "Task: Review Tax Files",
    },
  ];

  return (
    <div className="user-activity-log">
      {/* Header Section */}
      <div className="client-management-header">
        <h1>User Roles & Permissions</h1>
        <p>Business Management System / User Management</p>
        <div className="action-buttons">
          <button className="btn btn-light">
            <UploadOutlined /> Import
          </button>
          <button className="btn btn-light">
            <FilterOutlined /> Filter
          </button>
          <button className="btn btn-primary">
            <DownloadOutlined /> Download
          </button>
        </div>
      </div>

      {/* User Activity Log Table */}
      <div className="activity-log">
        <h2>User Activity Log</h2>
        <table className="activity-log-table">
          <thead>
            <tr>
              <th>Action</th>
              <th>User</th>
              <th>Date & Time</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {activityLog.map((log, index) => (
              <tr key={index}>
                <td>{log.action}</td>
                <td>{log.user}</td>
                <td>{log.dateTime}</td>
                <td>{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserActivityLog;
