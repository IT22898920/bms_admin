import React, { useEffect, useState } from "react";
import {
  DownloadOutlined,
  FilterOutlined,
  UploadOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import { Modal, Button, Checkbox, Input } from "antd";
import profile_image from "../../img/user.png";
import "./Phase1Details.css";
import { Spin, Alert } from "antd";
import { useParams } from "react-router-dom";
import axios from "axios";

const Phase1Details = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { id } = useParams(); // Get the document ID from the URL
  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  useEffect(() => {
    const fetchDocumentDetails = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/document/document-id/${id}`,
          { withCredentials: true }
        );

        // Filter the document data to include only non-null and non-empty values
        const filteredDocument = Object.fromEntries(
          Object.entries(response.data.document).filter(
            ([_, value]) =>
              value !== null && value !== undefined && value !== ""
          )
        );

        setDocument(filteredDocument);
      } catch (err) {
        console.error("Error fetching document:", err);
        setError("Failed to fetch document details.");
      } finally {
        setLoading(false);
      }
    };

    fetchDocumentDetails();
  }, [id]);


  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  const handleConfirm = () => {
    // Add your confirm logic here
    console.log("Confirmed");
    setIsModalVisible(false);
  };
  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return <Alert message="Error" description={error} type="error" showIcon />;
  }
  return (
    <div className="phase1-details">
      {/* Header */}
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

      <div className="details-container">
        {/* Left Section */}
        <div className="contact-details-section">
          <div className="profile-header">
            <img src={profile_image} alt="Profile" />
            <div className="client-info">
              <h2>Ernest J. Johnson</h2>
              <p className="client-id">ID: #1234</p>
            </div>
          </div>
          <div className="divider"></div>
          <h3>Contact Details:</h3>
          <ul className="contact-details">
            <li>
              <MailOutlined /> Jhonson@Gmail.com
            </li>
            <li>
              <PhoneOutlined /> +92 1234 5678
            </li>
            <li>
              <EnvironmentOutlined /> Lorem Ipsum Doolf, Gdf Ygfsdyf
            </li>
          </ul>
        </div>

        {/* Right Section */}
        <div className="details-section">
          <h3>DETAILS</h3>
          <div className="details">
            {document &&
              Object.entries(document).map(([key, value]) => (
                <div className="detail-item" key={key}>
                  <span className="detail-label">
                    {key.charAt(0).toUpperCase() +
                      key.slice(1).replace(/_/g, " ")}
                    :
                  </span>
                  <span className="detail-value">
                    {key === "documentAttach" ? (
                      <a href={value} target="_blank" rel="noopener noreferrer">
                        View Attachment
                      </a>
                    ) : typeof value === "boolean" ? (
                      value ? (
                        "Yes"
                      ) : (
                        "No"
                      )
                    ) : (
                      value
                    )}
                  </span>
                </div>
              ))}
          </div>
          <div className="action-buttons">
            <button className="btn btn-reject" onClick={showModal}>
              Reject
            </button>
            <button className="btn btn-verified">Verified</button>
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal
        title="Why you Return?"
        visible={isModalVisible}
        onCancel={handleCancel}
        footer={[
          <Button key="cancel" onClick={handleCancel}>
            Cancel
          </Button>,
          <Button key="confirm" type="primary" onClick={handleConfirm}>
            Confirm
          </Button>,
        ]}
      >
        <form>
          <div className="modal-field">
            <label>
              Lorem Ipsum <span style={{ color: "red" }}>*</span>
            </label>
            <Input placeholder="Enter lorem ipsum" />
          </div>
          <div className="modal-field">
            <label>
              Description <span style={{ color: "red" }}>*</span>
            </label>
            <Input.TextArea placeholder="Enter description" rows={4} />
          </div>
          <div className="modal-field">
            <label>
              Missing Fields <span style={{ color: "red" }}>*</span>
            </label>
            <div className="checkbox-group">
              <Checkbox>Phone number</Checkbox>
              <Checkbox>Full name</Checkbox>
              <Checkbox>Document</Checkbox>
              <Checkbox>Name</Checkbox>
              <Checkbox>School</Checkbox>
              <Checkbox>Resume</Checkbox>
            </div>
          </div>
          <div className="modal-field">
            <label>Upload Document</label>
            <Input type="file" />
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Phase1Details;
