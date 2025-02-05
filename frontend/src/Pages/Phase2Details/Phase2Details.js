import React, { useEffect, useState } from "react";
import {
  DownloadOutlined,
  FilterOutlined,
  UploadOutlined,
  MailOutlined,
  PhoneOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import {
  Modal,
  Button,
  Checkbox,
  Input,
  Form,
  message,
  Upload,
  Spin,
  Alert,
} from "antd";
import profile_image from "../../img/user.png";
import "../Phase1 Details/Phase1Details.css";
import { useParams } from "react-router-dom";
import axios from "axios";

const Phase2Details = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const { id } = useParams();
  console.log("Document ID from URL:", id);

  const [document, setDocument] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // For rejection
  const [checkedFields, setCheckedFields] = useState([]);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectionFile, setRejectionFile] = useState(null);

  // For viewing attachments
  const [attachmentModalOpen, setAttachmentModalOpen] = useState(false);
  const [attachmentUrls, setAttachmentUrls] = useState([]);

  useEffect(() => {
    const fetchDocumentDetails = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/document/document-id/${id}`,
          { withCredentials: true }
        );

        // Filter the document data to include only non-null, non-empty values
        const filteredDocument = Object.fromEntries(
          Object.entries(response.data.document).filter(
            ([_, value]) => value !== null && value !== undefined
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
    setCheckedFields([]);
    setRejectionReason("");
    setRejectionFile(null);
  };

  const handleUploadChange = (info) => {
    if (info.fileList.length > 0) {
      setRejectionFile(info.fileList[0].originFileObj);
    } else {
      setRejectionFile(null);
    }
  };

  // Helper to detect a Cloudinary URL
  const isCloudinaryUrl = (val) =>
    typeof val === "string" && val.startsWith("https://res.cloudinary.com/");

  // Collect all attachment URLs in an array:
  let allAttachments = [];
  if (document?.formData) {
    Object.entries(document.formData).forEach(([key, value]) => {
      if (isCloudinaryUrl(value)) {
        allAttachments.push({ label: key, url: value });
      }
    });
  }

  const handleConfirm = async () => {
    try {
      const formData = new FormData();

      // Append rejection or verification details
      formData.append(
        "status",
        checkedFields.length > 0 ? "Rejected" : "Verified"
      );
      formData.append(
        "rejectionReason",
        checkedFields.length > 0 ? rejectionReason : ""
      );
      formData.append(
        "description",
        checkedFields.length > 0 ? "Please correct the highlighted fields." : ""
      );

      // Corrections
      checkedFields.forEach((field) => {
        formData.append("corrections[]", field);
      });

      // If there's a rejection file, append it
      if (rejectionFile) {
        formData.append("rejectionFile", rejectionFile);
      }

      const response = await axios.put(
        `${process.env.REACT_APP_BACKEND_URL}/api/document/verify-document/${id}`,
        formData,
        {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      message.success(response.data.message);
      setIsModalVisible(false);
      setCheckedFields([]);
      setRejectionReason("");
      setRejectionFile(null);

      // Refresh document details
      const updatedDocument = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/document/document-id/${id}`,
        { withCredentials: true }
      );
      setDocument(updatedDocument.data.document);
    } catch (error) {
      console.error("Error updating document:", error);
      message.error("Failed to update the document. Please try again.");
    }
  };

  const handleCheckboxChange = (field) => {
    setCheckedFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    );
  };

  const handleNextStage = async () => {
    try {
      const response = await axios.put(
        `${process.env.REACT_APP_BACKEND_URL}/api/document/next-stage/${id}`,
        {},
        { withCredentials: true }
      );
      message.success(response.data.message);
      setDocument(response.data.document);
    } catch (error) {
      console.error("Error moving to the next stage:", error);
      message.error("Failed to move to the next stage. Please try again.");
    }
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
              <h2>{document?.clientID?.name || "Unknown Client"}</h2>
              <p className="client-id">
                ID: #{document?.clientID?._id || "N/A"}
              </p>
            </div>
          </div>
          <div className="divider"></div>
          <h3>Contact Details:</h3>
          <ul className="contact-details">
            {document?.clientID?.email && (
              <li>
                <MailOutlined /> {document.clientID.email}
              </li>
            )}
            {document.phone && (
              <li>
                <PhoneOutlined /> {document.phone}
              </li>
            )}
            {document.address && (
              <li>
                <EnvironmentOutlined /> {document.address}
              </li>
            )}
          </ul>
        </div>

        {/* Right Section */}
        <div className="details-section">
          <div className="details">
            <h3>DETAILS</h3>
            {document?.formData ? (
              Object.entries(document.formData).map(([key, value]) => (
                <div className="detail-item" key={key}>
                  <span className="detail-label">
                    {key.charAt(0).toUpperCase() +
                      key.slice(1).replace(/_/g, " ")}
                    :
                  </span>
                  <span className="detail-value">
                    {value === "" || value === null ? (
                      "N/A"
                    ) : key === "documentAttach" ? (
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
              ))
            ) : (
              <p>No form data available.</p>
            )}

            {/* Add a single button that shows *all* Cloudinary attachments */}
            {allAttachments.length > 0 && (
              <button
                className="btn btn-light"
                onClick={() => {
                  setAttachmentUrls(allAttachments);
                  setAttachmentModalOpen(true);
                }}
              >
                View Attachment(s)
              </button>
            )}
          </div>

          <div className="action-buttons">
            <button className="btn btn-reject" onClick={showModal}>
              Reject
            </button>
            {document?.timelineStatus === "Done" ? (
              <button
                className="btn btn-verified"
                onClick={() => {
                  Modal.confirm({
                    title: "Confirm Verification",
                    content: "Are you sure you want to verify this document?",
                    okText: "Yes, Verify",
                    cancelText: "Cancel",
                    onOk: async () => {
                      try {
                        const response = await axios.put(
                          `${process.env.REACT_APP_BACKEND_URL}/api/document/verify-document/${id}`,
                          { status: "Verified" },
                          { withCredentials: true }
                        );
                        message.success(response.data.message);
                        // Refresh the document data after verification
                        const updatedDocument = await axios.get(
                          `${process.env.REACT_APP_BACKEND_URL}/api/document/document-id/${id}`,
                          { withCredentials: true }
                        );
                        setDocument(updatedDocument.data.document);
                      } catch (error) {
                        console.error("Error verifying document:", error);
                        message.error(
                          "Failed to verify the document. Please try again."
                        );
                      }
                    },
                  });
                }}
              >
                Verified
              </button>
            ) : (
              <button className="btn btn-next" onClick={handleNextStage}>
                Next
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reject Modal */}
      <Modal
        title="Why are you rejecting this document?"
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
        <Form layout="vertical">
          <Form.Item label="Reason for Rejection" required>
            <Input.TextArea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter the reason for rejection"
            />
          </Form.Item>

          <Form.Item label="Fields to Correct">
            <Checkbox.Group
              options={Object.keys(document?.formData || {}).filter(
                (field) => field !== "renewalPreferences"
              )}
              value={checkedFields}
              onChange={(checkedValues) => setCheckedFields(checkedValues)}
            />
          </Form.Item>
          <Form.Item label="Attach Rejection File">
            <Upload
              showUploadList={false}
              beforeUpload={() => false}
              onChange={handleUploadChange}
            >
              <Button icon={<UploadOutlined />}>Click to Upload</Button>
            </Upload>
            {rejectionFile && (
              <div>
                <strong>Uploaded File:</strong> {rejectionFile.name}
              </div>
            )}
          </Form.Item>
        </Form>
      </Modal>

      {/* Attachment(s) Modal */}
      <Modal
        title="All Attachments"
        visible={attachmentModalOpen}
        footer={null}
        onCancel={() => setAttachmentModalOpen(false)}
        width={800}
      >
        {attachmentUrls.map(({ label, url }) => (
          <div key={url} style={{ marginBottom: "1rem" }}>
            <h4>{label}</h4>
            {/* 
              For simplicity, we just link out to the URL in a new tab.
              If you want to embed images or PDFs, check the file extension 
              and render <img> or <iframe> accordingly. 
            */}
            <a href={url} target="_blank" rel="noopener noreferrer">
              Open Attachment
            </a>
          </div>
        ))}
      </Modal>
    </div>
  );
};

export default Phase2Details;
