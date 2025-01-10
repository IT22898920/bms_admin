import React, { useState, useEffect } from "react";
import {
  DownloadOutlined,
  FilterOutlined,
  UploadOutlined,
  DeleteOutlined,
  EyeOutlined,
  EllipsisOutlined,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons";
// import "../Renewal Management/RenewalManagement.css";
import axios from "axios";
import "./AllRequests.css";

const AllRequests = () => {
  const [data, setData] = useState([]); // State for API data
  const [loading, setLoading] = useState(true); // State for loading
  const [error, setError] = useState(null); // State for errors

  // Fetch client services from backend
  useEffect(() => {
    const fetchClientServices = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/client-service/get-all`,
          {
            withCredentials: true, // Send cookies for authentication
          }
        );
        setData(response.data.data); // Set the fetched data
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch data.");
        setLoading(false);
      }
    };

    fetchClientServices();
  }, []);
  const handleDelete = async (id) => {
    try {
      const confirm = window.confirm(
        "Are you sure you want to delete this entry?"
      );
      if (!confirm) return;

      await axios.delete(
        `${process.env.REACT_APP_BACKEND_URL}/api/client-service/${id}`,
        {
          withCredentials: true, // Include authentication token/cookie
        }
      );

      alert("Client service deleted successfully!");
      setData((prevData) => prevData.filter((item) => item._id !== id)); // Update state to remove deleted entry
    } catch (error) {
      console.error("Error deleting client service:", error);
      alert("Failed to delete client service. Please try again.");
    }
  };

  const handleSendForm = async (email, serviceName) => {
    try {
      const confirm = window.confirm(
        `Are you sure you want to send the service form for "${serviceName}" to ${email}?`
      );
      if (!confirm) return;

            await axios.post(
              `${process.env.REACT_APP_BACKEND_URL}/api/client-service/send-service-form`,
              { email, serviceName },
              { withCredentials: true }
            );

      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/api/forms/send-form-with-details`,
        { email, serviceName },
        {
          withCredentials: true, // Include authentication token/cookie
        }
      );

      alert(response.data.message || "Service form sent successfully!");

      // Update the local state to set the status to active
      setData((prevData) =>
        prevData.map((item) =>
          item.clientemail === email && item.serviceName === serviceName
            ? { ...item, status: "active" }
            : item
        )
      );
    } catch (error) {
      console.error("Error sending service form:", error);
      alert(
        error.response?.data?.message ||
          "Failed to send the service form. Please try again."
      );
    }
  };

  const renderStatus = (status) => {
    const badgeStyles = {
      active: {
        backgroundColor: "#28a745",
        color: "white",
        padding: "6px 12px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "bold",
        textTransform: "capitalize",
      },
      pending: {
        backgroundColor: "#ffc107",
        color: "black",
        padding: "6px 12px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "bold",
        textTransform: "capitalize",
      },
      overdue: {
        backgroundColor: "#dc3545",
        color: "white",
        padding: "6px 12px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "bold",
        textTransform: "capitalize",
      },
      default: {
        backgroundColor: "#6c757d",
        color: "white",
        padding: "6px 12px",
        borderRadius: "20px",
        fontSize: "12px",
        fontWeight: "bold",
        textTransform: "capitalize",
      },
    };

    const style = badgeStyles[status.toLowerCase()] || badgeStyles.default;

    return <span style={style}>{status}</span>;
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }
  return (
    <div className="renewal-management">
      <div className="client-management-header">
        <h1>All Requests Management</h1>
        <p>Business Management System / All Requests Management</p>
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

      <div className="filter-row">
        <select className="filter-select">
          <option>Service</option>
          <option>Visa Renewal</option>
          <option>Business Licensing</option>
          <option>Tax Consultation</option>
        </select>

        <select className="filter-select">
          <option>Status</option>
          <option>Active</option>
          <option>Pending</option>
          <option>Overdue</option>
        </select>
      </div>

      <div className="export-bar">
        <select className="results-count">
          <option>10</option>
          <option>20</option>
          <option>30</option>
        </select>

        <div style={{ display: "flex", flex: 2, alignItems: "center" }}>
          <input
            type="text"
            placeholder="Search users"
            className="custom-search-input"
          />

          <button className="export-btn">
            <DownloadOutlined /> Export
          </button>
        </div>
      </div>

      <table className="renewal-table">
        <thead>
          <tr>
            <th>
              <input type="checkbox" />
            </th>
            <th>ID</th>
            <th>Client Name</th>
            <th>Client Email</th>
            <th>Service</th>
            <th>requset Date</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item, index) => (
            <tr key={index}>
              <td>
                <input type="checkbox" />
              </td>
              <td>{item._id}</td>
              <td>{item.clientName}</td>
              <td>{item.clientemail}</td>
              <td>{item.serviceName}</td>
              <td>{new Date(item.createdAt).toLocaleDateString()}</td>
              <td>{renderStatus(item.status)}</td>
              <td>
                <button
                  className="action-btn"
                  onClick={() => handleDelete(item._id)}
                >
                  <DeleteOutlined />
                </button>
                {item.status !== "active" && (
                  <button
                    className="action-btn"
                    onClick={() =>
                      handleSendForm(item.clientemail, item.serviceName)
                    }
                  >
                    Send Service Form
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pagination">
        <span>
          Showing {data.length} of {data.length} Requests
        </span>
        <div className="page-buttons">
          <button>
            <LeftOutlined />
          </button>
          <button className="active">1</button>
          <button>2</button>
          <button>3</button>
          <button>
            <RightOutlined />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AllRequests;
