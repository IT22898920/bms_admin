import React from "react";
import {
  DownloadOutlined,
  FilterOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import "./SecurityPrivacy.css";
import { Link, useNavigate } from "react-router-dom";

const SecurityPrivacy = () => {
  return (
    <div className="security-privacy">
      {/* Header Section */}
      <div className="client-management-header">
        <h1>Security & Privacy</h1>
        <p>Business Management System / Security & Privacy</p>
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

      {/* User Access Management Section */}
      <div className="user-access-management">
        <h2>User Access Management:</h2>
        <table className="access-management-table">
          <thead>
            <tr>
              <th>User Name</th>
              <th>Role</th>
              <th>Last Login</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Alice Smith</td>
              <td>Admin</td>
              <td>09/01/2024</td>
              <td className="status active">Active</td> {/* Green background */}
            </tr>
            <tr>
              <td>Alice Smith</td>
              <td>Renter</td>
              <td>09/01/2024</td>
              <td className="status suspend">Suspend</td> {/* Red text */}
            </tr>
          </tbody>
        </table>
        <div className="user-actions">
          <button className="btn btn-primary">Edit Role</button>
          <button
            className="btn btn-secondary"
            style={{
              height: "50px", // Specify the exact height
              width: "140px",
            }}
          >
            Revoke Access
          </button>
          <Link to="/admin/CreateRole">
            <button className="btn btn-primary">Create Role</button>
          </Link>
        </div>
      </div>

      {/* Authentication Modes Section */}
      <div className="authentication-modes">
        <h2>Authentication Modes:</h2>
        <div className="two-factor-auth">
          <label>Two-Factor Authentication:</label>
          <label className="switch">
            <input type="checkbox" />
            <span className="slider"></span>
          </label>
        </div>
        <button className="btn btn-primary">Edit Password Policy</button>
      </div>

      {/* Security Alerts Section */}
      <div className="security-alerts">
        <h2>Security Alerts:</h2>
        <p>
          Failed Logins: <b>5</b> (Last 24 hours)
        </p>
        <p>
          Unauthorized Access Attempts: <b>2</b>
        </p>
      </div>
    </div>
  );
};

export default SecurityPrivacy;
