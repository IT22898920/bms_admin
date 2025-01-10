import React, { useEffect, useState } from "react";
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
import "./ComplianceDocumentation.css";
import axios from "axios";

const ComplianceDocumentation = () => {
  const [kycData, setKycData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filteredData, setFilteredData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedComplaintDetails, setSelectedComplaintDetails] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  // Fetch KYC data from the backend
  const fetchKycData = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/complaint/filter/Compliance Documentation`,
        {
          withCredentials: true, // Include credentials for secure endpoints
        }
      );
      setKycData(response.data);
      setFilteredData(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching KYC data:", err);
      setError("Failed to fetch KYC data.");
      setLoading(false);
    }
  };

  // Call fetchKycData on component mount
  useEffect(() => {
    fetchKycData();
  }, []);

  // Filter data based on search query
  useEffect(() => {
    if (searchQuery) {
      const filtered = kycData.filter((item) =>
        item.firstName.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredData(filtered);
    } else {
      setFilteredData(kycData);
    }
  }, [searchQuery, kycData]);

  // Handle opening the dialog with complaint details
  const handleViewComplaint = (details) => {
    setSelectedComplaintDetails(details);
    setIsDialogOpen(true);
  };

  // Handle closing the dialog
  const handleCloseDialog = () => {
    setSelectedComplaintDetails("");
    setIsDialogOpen(false);
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="kyc-management">
      <div className="client-management-header">
        <h1>Compliance Documentation</h1>
        <p>Business Management System / Compliance Management</p>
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
          <option>Client Name</option>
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

        <select className="filter-select">
          <option>Last Activity</option>
          <option>Recent</option>
          <option>Oldest</option>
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
            placeholder="Search by Client Name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="custom-search-input"
          />

          <button className="export-btn">
            <DownloadOutlined /> Export
          </button>
        </div>
      </div>

      <table className="kyc-table">
        <thead>
          <tr>
            <th>
              <input type="checkbox" />
            </th>
            <th>ID</th>
            <th>Client Name</th>
            <th>Complaint Document Status</th>
            <th>Last Update</th>
            <th>Upload Documents</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredData.map((data, index) => (
            <tr key={index}>
              <td>
                <input type="checkbox" />
              </td>
              <td>{data.id}</td>
              <td>{data.firstName}</td>
              <td>{data.status}</td>
              <td>{data.lastUpdate || "N/A"}</td>
              <td>
                {data.fileAttachment ? (
                  <a
                    href={data.fileAttachment}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View Document
                  </a>
                ) : (
                  "No Document"
                )}
              </td>
              <td>
                <button
                  className="action-btn"
                  onClick={() => handleViewComplaint(data.complaintDetails)}
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="pagination">
        <span>Showing 7 of 15 Transactions</span>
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
      {/* Dialog Box for Complaint Details */}
      {isDialogOpen && (
        <div className="dialog-overlay">
          <div className="dialog-box">
            <h2>Complaint Details</h2>
            <p>{selectedComplaintDetails}</p>
            <button className="btn btn-close" onClick={handleCloseDialog}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ComplianceDocumentation;
