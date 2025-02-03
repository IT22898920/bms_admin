import React, { useState, useEffect } from "react";
import axios from "axios";
import { Table, Spin, Modal, Form, Input, Button, message, Switch } from "antd";
import "./MyRequestForm.css";

const MyRequestForm = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [renewalPreferences, setRenewalPreferences] = useState(false);
  const [formData, setFormData] = useState({}); // Manage form data using state

  // Fetch client services on component mount
  useEffect(() => {
    const fetchClientServices = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/users/client-services`,
          { withCredentials: true }
        );
        setServices(response.data.data);
        setLoading(false);
      } catch (err) {
        setError("Failed to fetch services. Please try again.");
        setLoading(false);
      }
    };
    fetchClientServices();
  }, []);

  // View button click handler
const handleViewClick = (service) => {
  setSelectedService(service);

  // Instead of "acc[field._id] = field.value", use field.label
  const initialValues = service.fields.reduce((acc, field) => {
    acc[field.label] = field.value || ""; // Use label as the key
    return acc;
  }, {});

  setFormData(initialValues);
  setRenewalPreferences(false);
  setIsModalVisible(true);
};

  // Close the modal
  const handleModalClose = () => {
    setIsModalVisible(false);
    setSelectedService(null);
    setFormData({}); // Clear form data on modal close
  };

  // Form submission handler
const handleFormSubmit = async () => {
  const formDataToSend = new FormData();

  for (const key in formData) {
    if (formData[key] instanceof File) {
      console.log(`Appending file: ${key}`);

      if (key === "Document Upload 1") {
        formDataToSend.append("file1", formData[key]); // Must match Multer field name
      } else if (key === "Document Upload 2") {
        formDataToSend.append("file2", formData[key]); // Must match Multer field name
      } else {
        formDataToSend.append("documentAttach", formData[key]); // Default file field
      }
    } else {
      formDataToSend.append(`formData[${key}]`, formData[key]);
    }
  }

  formDataToSend.append("formData[renewalPreferences]", renewalPreferences);

  try {
    console.log("Submitting formData:", formDataToSend);
    await axios.post(
      `${process.env.REACT_APP_BACKEND_URL}/api/document/create`,
      formDataToSend,
      {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      }
    );

    message.success("Document created successfully!");
    handleModalClose();
  } catch (err) {
    console.error("Error submitting form:", err);
    message.error("Failed to create the document. Please try again.");
  }
};







  // Dynamic field rendering based on type
const renderFieldInput = (field) => {
  const fieldValue = formData[field.label] || "";

  const handleFieldChange = (e) => {
    if (field.label === "Document Upload 1") {
      setFormData({ ...formData, "Document Upload 1": e.target.files[0] });
    } else if (field.label === "Document Upload 2") {
      setFormData({ ...formData, "Document Upload 2": e.target.files[0] });
    } else {
      setFormData({ ...formData, [field.label]: e.target.value });
    }
  };

  switch (field.type) {
    case "text":
      return <Input value={fieldValue} onChange={handleFieldChange} />;
    case "email":
      return (
        <Input type="email" value={fieldValue} onChange={handleFieldChange} />
      );
    case "number":
      return (
        <Input type="number" value={fieldValue} onChange={handleFieldChange} />
      );
    case "date":
      return (
        <Input type="date" value={fieldValue} onChange={handleFieldChange} />
      );
    case "textarea":
      return (
        <Input.TextArea
          rows={4}
          value={fieldValue}
          onChange={handleFieldChange}
        />
      );
    case "file":
      return <Input type="file" onChange={handleFieldChange} />;
    case "file1":
      return <Input type="file" onChange={handleFieldChange} />;
    default:
      return <Input value={fieldValue} onChange={handleFieldChange} />;
  }
};





  // Ant Design table columns
  const columns = [
    {
      title: "Service Name",
      dataIndex: "servicename",
      key: "servicename",
    },
    {
      title: "Description",
      dataIndex: "serviceDescription",
      key: "serviceDescription",
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <button onClick={() => handleViewClick(record)} className="view-button">
          View
        </button>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="my-request-form">
      <h1>My Request Forms</h1>
      <Table
        columns={columns}
        dataSource={services}
        rowKey="_id"
        pagination={{ pageSize: 5 }}
      />

      {/* Modal for viewing and filling form */}
      <Modal
        title={`Fill Form - ${selectedService?.servicename}`}
        visible={isModalVisible}
        onCancel={handleModalClose}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleFormSubmit}>
          {selectedService?.fields.map((field) => (
            <Form.Item
              key={field._id}
              name={field.label} // <-- Use label here
              label={field.label} // For display
              rules={[
                {
                  required: field.required,
                  message: `${field.label} is required`,
                },
              ]}
            >
              {renderFieldInput(field)}
            </Form.Item>
          ))}

          <Form.Item label="Renewal Preferences">
            <div>
              <span style={{ marginRight: 10 }}>Auto yearly Renewal:</span>
              <Switch
                checked={renewalPreferences}
                onChange={(checked) => setRenewalPreferences(checked)}
              />
            </div>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Submit Form
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MyRequestForm;
