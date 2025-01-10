import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  DownloadOutlined,
  FilterOutlined,
  UploadOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import "./ClientManagementDetails.css";
import profile_image from "../../img/user.png";
import { message } from "antd";

const ClientManagementDetails = () => {
  const { id } = useParams(); // Get the client ID from the URL
  const [clientData, setClientData] = useState(null); // State for client details
  const [loading, setLoading] = useState(true); // Loading state

  // Fetch client details from the backend
  const fetchClientDetails = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/users/client-management-details/${id}`,
        { withCredentials: true }
      );
      setClientData(response.data.data); // Set the fetched client details
      setLoading(false);
    } catch (error) {
      console.error("Error fetching client details:", error);
      message.error("Failed to load client details. Please try again later.");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientDetails(); // Call the fetch function when the component loads
  }, [id]);

  if (loading) {
    return <p>Loading client details...</p>;
  }

  if (!clientData) {
    return <p>No client data found.</p>;
  }

  const timelineData = [
    {
      title: "Client Added",
      description: "Initial client registration.",
      date: "April 23, 2024, 09:40 AM",
      action: "View Details",
      status: "completed",
    },
    {
      title: "KYC Verified",
      description: "Passport and address proof.",
      date: "April 23, 2024, 09:40 AM",
      action: "View Documents",
      status: "completed",
    },
    {
      title: "Visa Application Submitted",
      description: "Submitted to Immigration Office.",
      date: "April 23, 2024, 09:40 AM",
      action: "Edit / Resubmit",
      status: "completed",
    },
    {
      title: "Visa Approved",
      description: "Approval granted.",
      date: "April 23, 2024, 09:40 AM",
      action: "View Details",
      status: "completed",
    },
  ];

  return (
    <div className="client-management">
      {/* Header */}
      <div className="client-management-header">
        <h1>Client Management</h1>
        <p>Business Management System / Client Management</p>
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

      {/* Main Content */}
      <div className="client-management-body">
        {/* Left: Contact Details */}
        <div className="contact-details-section">
          <div className="profile-header">
            <img src={profile_image} alt="Profile" />
            <div className="client-info">
              <h2>{clientData.name}</h2>
              <p className="client-id">ID: #{clientData._id}</p>
            </div>
          </div>
          <div className="divider"></div>
          <h3>Contact Details:</h3>
          <ul className="contact-details">
            <li>
              <MailOutlined /> {clientData.email || "N/A"}
            </li>
            <li>
              <PhoneOutlined /> {clientData.phone || "N/A"}
            </li>
            <li>
              <EnvironmentOutlined /> {clientData.address || "N/A"}
            </li>
          </ul>
        </div>

        {/* Right: Details and Timeline */}
        <div className="details-and-timeline">
          <div className="details-section">
            <h3>DETAILS</h3>
            <div className="details">
              <div className="detail-item">
                <span className="detail-label">Name:</span>
                <span className="detail-value">{clientData.name}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Email:</span>
                <span className="detail-value">{clientData.email}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Address:</span>
                <span className="detail-value">
                  {clientData.address || "N/A"}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Phone:</span>
                <span className="detail-value">
                  {clientData.phone || "N/A"}
                </span>
              </div>
            </div>
          </div>

          <div className="timeline-section">
            <h3>SERVICE TIMELINE</h3>
            <div className="timeline">
              {timelineData.map((item, index) => (
                <div className="timeline-item" key={index}>
                  <div className="status-icon">✔</div>
                  <div className="timeline-content">
                    <h4 className="timeline-title">{item.title}</h4>
                    <p className="timeline-description">{item.description}</p>
                    <span className="timeline-date">{item.date}</span>
                  </div>
                  <div className="timeline-action">
                    <a href="#" className="timeline-link">
                      {item.action}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientManagementDetails;
