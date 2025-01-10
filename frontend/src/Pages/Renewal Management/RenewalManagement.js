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
import axios from "axios";
import { Modal, Form, Input, Button, Upload, message, Spin, Alert } from "antd";
import "./RenewalManagement.css";
import { useNavigate } from "react-router-dom"; // For navigation

const RenewalManagement = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [form] = Form.useForm(); // Ant Design form instance
  const navigate = useNavigate(); // Navigation hook

  // Fetch documents from backend
  useEffect(() => {
    const fetchDocuments = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/document/all-document`,
          { withCredentials: true }
        );
        setDocuments(response.data.documents);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching documents:", error);
        message.error("Failed to fetch documents.");
        setLoading(false);
      }
    };

    fetchDocuments();
  }, []);

  // Pagination logic
  const displayedDocuments = documents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Pagination logic
  const filteredDocuments = documents.filter((doc) =>
    doc.ClientID?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const totalPages = Math.ceil(filteredDocuments.length / itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Show modal for uploading document
  const showUploadModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };

  // Upload document form submission
  const handleUpload = async (values) => {
    const formData = new FormData();
    formData.append("documentAttach", values.document.file.originFileObj);

    // Add additional fields if required
    Object.entries(values).forEach(([key, value]) => {
      if (key !== "document") formData.append(key, value);
    });

    try {
      await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/api/document/create`,
        formData,
        { withCredentials: true }
      );
      message.success("Document uploaded successfully.");
      setIsModalVisible(false);
      form.resetFields();
      // Re-fetch documents
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/document/renewal-preferences-true`,
        { withCredentials: true }
      );
      setDocuments(response.data.documents);
    } catch (error) {
      console.error("Error uploading document:", error);
      message.error("Failed to upload document.");
    }
  };
  // Delete document
  const handleDelete = async (id) => {
    Modal.confirm({
      title: "Are you sure you want to delete this document?",
      content: "This action cannot be undone.",
      okText: "Yes",
      cancelText: "No",
      onOk: async () => {
        try {
          await axios.delete(
            `${process.env.REACT_APP_BACKEND_URL}/api/document/delete-document/${id}`,
            { withCredentials: true }
          );
          message.success("Document deleted successfully.");
          setDocuments((prevDocs) => prevDocs.filter((doc) => doc._id !== id));
        } catch (error) {
          console.error("Error deleting document:", error);
          message.error("Failed to delete document.");
        }
      },
      onCancel: () => {
        message.info("Document deletion canceled.");
      },
    });
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="document-management">
      <div className="client-management-header">
        <h1>Renewal Management</h1>
        <p>Business Management System / Renewal Management</p>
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
          <Input
            placeholder="Search documents"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {error && (
            <Alert message="Error" description={error} type="error" showIcon />
          )}
          <button className="export-btn">
            <DownloadOutlined /> Export
          </button>
        </div>
      </div>
      <table className="renewal-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Client Name</th>
            <th>Service</th>
            <th>Uploaded Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {displayedDocuments.map((doc) => (
            <tr key={doc._id}>
              <td>{doc._id}</td>
              <td>{doc.ClientID?.name || "N/A"}</td>
              <td>{doc.serviceName || "N/A"}</td>
              <td>{new Date(doc.createdAt).toLocaleDateString()}</td>
              <td>
                <Button
                  icon={<EyeOutlined />}
                  onClick={() => navigate(`/document/${doc._id}`)}
                >
                  View
                </Button>
                <Button
                  icon={<DeleteOutlined />}
                  danger
                  onClick={() => handleDelete(doc._id)}
                >
                  Delete
                </Button>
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
    </div>
  );
};

export default RenewalManagement;
