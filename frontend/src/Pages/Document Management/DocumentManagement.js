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
import {
  Modal,
  Form,
  Input,
  Button,
  Upload,
  message,
  Spin,
  Alert,
  Select,
} from "antd";import "./DocumentManagement.css";
import { useNavigate } from "react-router-dom"; // For navigation


const { Option } = Select;


const DocumentManagement = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [form] = Form.useForm(); // Ant Design form instance
  const navigate = useNavigate(); // Navigation hook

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

  // Filter and paginate documents
  const filteredDocuments = documents.filter((doc) =>
    doc.ClientID?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const totalPages = Math.ceil(filteredDocuments.length / itemsPerPage);

  const displayedDocuments = filteredDocuments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const handlePageChange = (page) => {
    if (page > 0 && page <= totalPages) {
      setCurrentPage(page);
    }
  };


  const handleItemsPerPageChange = (value) => {
    setItemsPerPage(value);
    setCurrentPage(1);
  };
  const handleCancel = () => {
    setIsModalVisible(false);
    form.resetFields();
  };
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1); // Reset to the first page after search
  };
    const showUploadModal = () => setIsModalVisible(true);







  // Upload document form submission
  const handleUpload = async (values) => {
    const formData = new FormData();
    formData.append("documentAttach", values.document.file.originFileObj);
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
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/document/all-document`,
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
        <h1>Document Management</h1>
        <p>Business Management System / Document Management</p>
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
        <Select
          defaultValue={itemsPerPage}
          onChange={handleItemsPerPageChange}
          style={{ width: 120 }}
        >
          <Option value={10}>10</Option>
          <Option value={20}>20</Option>
          <Option value={30}>30</Option>
        </Select>

        <div style={{ display: "flex", flex: 2, alignItems: "center" }}>
          <Input
            placeholder="Search documents by client name"
            value={searchTerm}
            onChange={handleSearch}
            style={{ width: "50%", marginBottom: "1rem" }}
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
        <Button
          icon={<LeftOutlined />}
          disabled={currentPage === 1}
          onClick={() => handlePageChange(currentPage - 1)}
        />
        {[...Array(totalPages)].map((_, index) => (
          <Button
            key={index}
            type={currentPage === index + 1 ? "primary" : "default"}
            onClick={() => handlePageChange(index + 1)}
          >
            {index + 1}
          </Button>
        ))}
        <Button
          icon={<RightOutlined />}
          disabled={currentPage === totalPages}
          onClick={() => handlePageChange(currentPage + 1)}
        />
      </div>
    </div>
  );
};

export default DocumentManagement;
