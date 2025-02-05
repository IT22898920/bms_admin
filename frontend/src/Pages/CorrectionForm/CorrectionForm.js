import React, { useEffect, useState } from "react";
import { Form, Input, Button, message, Upload } from "antd";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const CorrectionForm = () => {
  const { id } = useParams();
  const [form] = Form.useForm();
  const [document, setDocument] = useState(null);
  const navigate = useNavigate();

  // We store user-chosen files in a local state keyed by field name
  // e.g. { fileFieldName: File, someOtherField: File, ... }
  const [uploadedFiles, setUploadedFiles] = useState({});

  useEffect(() => {
    const fetchDocument = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/document/document-id/${id}`,
          { withCredentials: true }
        );
        setDocument(response.data.document || {});
        // Pre-populate the form with existing formData
        form.setFieldsValue(response.data.document?.formData || {});
      } catch (error) {
        console.error("Error fetching document:", error);
      }
    };

    fetchDocument();
  }, [id, form]);

  // Helper to see if a string is a Cloudinary link:
  const isCloudinaryUrl = (val) =>
    typeof val === "string" && val.startsWith("https://res.cloudinary.com/");

  const handleSubmit = async (values) => {
    try {
      // We build a FormData object manually
      const formDataToSend = new FormData();

      // For each correction field:
      document.corrections.forEach((fieldName) => {
        const currentValue = values[fieldName];

        // Check if user chose a new file in uploadedFiles
        if (uploadedFiles[fieldName]) {
          // They picked a new file. Append it under the same field name
          formDataToSend.append(fieldName, uploadedFiles[fieldName]);
        } else {
          // No new file chosen. Maybe it's text or an existing Cloudinary URL
          formDataToSend.append(`formData[${fieldName}]`, currentValue || "");
        }
      });

      // Make the PUT request
      await axios.put(
        `${process.env.REACT_APP_BACKEND_URL}/api/document/submit-corrections/${id}`,
        formDataToSend,
        {
          withCredentials: true,
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      message.success("Corrections submitted successfully!");
      navigate("/register-user-home");
    } catch (error) {
      console.error("Error submitting corrections:", error);
      message.error("Failed to submit corrections. Please try again.");
    }
  };

  // For each field, we decide whether to show a text input or file input
  // If the existing value looks like a Cloudinary URL, we can offer them a file input
  // Alternatively, you can do more robust logic (like checking how it was originally set).
  const renderCorrectionField = (field) => {
    const fieldValue = form.getFieldValue(field);
    const isUrl = isCloudinaryUrl(fieldValue);

    if (isUrl) {
      // Show both the existing URL and a file input
      return (
        <div>
          <p>Current file: {fieldValue}</p>
          <Upload
            beforeUpload={(file) => {
              // We'll store this file in state, not upload automatically
              setUploadedFiles((prev) => ({ ...prev, [field]: file }));
              return false; // prevent auto-upload
            }}
            multiple={false}
            showUploadList={false}
          >
            <Button>Select new file</Button>
          </Upload>
        </div>
      );
    } else {
      // Just show a text input
      return <Input />;
    }
  };

  if (!document) {
    return <p>Loading...</p>;
  }

  return (
    <div>
      <h2>Submit Corrections</h2>
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={document?.formData}
      >
        {document?.corrections?.length > 0 ? (
          document.corrections.map((field) => (
            <Form.Item
              key={field}
              name={field}
              label={field.charAt(0).toUpperCase() + field.slice(1)}
              rules={[{ required: true, message: `Please correct ${field}` }]}
            >
              {renderCorrectionField(field)}
            </Form.Item>
          ))
        ) : (
          <p>No corrections required.</p>
        )}

        <Form.Item>
          <Button type="primary" htmlType="submit">
            Submit
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default CorrectionForm;
