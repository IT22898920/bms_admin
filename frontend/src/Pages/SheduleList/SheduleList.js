import React, { useEffect, useState } from "react";
import axios from "axios";
import { Table, Spin, Alert, Radio, Modal, Button, Select, Input } from "antd";
import "./SheduleList.css";

const { Option } = Select;

const SheduleList = () => {
  const [loading, setLoading] = useState(true);
  const [meetings, setMeetings] = useState([]);
  const [admins, setAdmins] = useState([]); // State to store admin users
  const [error, setError] = useState(null);
  const [meetingType, setMeetingType] = useState("all"); // Default to "all" to show all meetings
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState(null); // Store selected meeting details
  const [meetingLink, setMeetingLink] = useState(""); // For storing meeting link
  const [selectedAdmin, setSelectedAdmin] = useState(""); // For storing selected admin user

  // Fetch all meetings
  const fetchMeetings = async () => {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_URL}/api/meeting-schedule/all-meetings`,
        {
          withCredentials: true, // Send cookies for authentication
        }
      );
      setMeetings(response.data.meetings);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load meetings");
      setLoading(false);
    }
  };

  // Fetch admin users
  const fetchAdmins = async () => {
    try {
      const response = await axios.get(
        "http://localhost:7001/api/users/only-admin-name", // Fetch admins from the backend
        { withCredentials: true }
      );
      setAdmins(response.data.data); // Assuming "data" contains an array of admins with "name"
    } catch (err) {
      console.error("Error fetching admin users:", err);
      setError("Failed to load admin data");
    }
  };

  useEffect(() => {
    fetchMeetings();
    fetchAdmins(); // Fetch admin users when the component mounts
  }, []);

  // Handle radio button change for meeting type filter
  const handleMeetingTypeChange = (e) => {
    setMeetingType(e.target.value);
  };

  // Filter meetings based on selected meeting type
  const filteredMeetings =
    meetingType === "all"
      ? meetings
      : meetings.filter((meeting) => meeting.meetingType === meetingType);

  // Handle row click (for Google Meet)
  const handleRowClick = (record) => {
    if (record.meetingType === "Google Meet") {
      setSelectedMeeting(record);
      setIsModalVisible(true);
    }
  };

  // Handle modal cancel
  const handleCancel = () => {
    setIsModalVisible(false);
  };

  // Function to send the email and notify the admin
  const handleSendEmail = async () => {
    if (!selectedAdmin || !meetingLink || !selectedMeeting) {
      alert("Please select an admin and enter a meeting link.");
      return;
    }

    try {
      await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/api/users/send-meeting-link`,
        {
          meetingLink,
          email: selectedMeeting.email,
          adminEmail: selectedAdmin, // Admin's ID
          meetingDetails: {
            clientName: selectedMeeting.firstName,
            contactNumber: selectedMeeting.contactNumber,
            preferredDate: selectedMeeting.preferredDate,
            preferredTime: selectedMeeting.preferredTime,
          },
        },
        { withCredentials: true }
      );

      alert("Meeting details sent successfully!");
      setIsModalVisible(false);
    } catch (err) {
      console.error("Error sending meeting link:", err);
      alert("Failed to send meeting details.");
    }
  };

  // Define table columns
  const columns = [
    {
      title: "First Name",
      dataIndex: "firstName",
      key: "firstName",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Contact Number",
      dataIndex: "contactNumber",
      key: "contactNumber",
    },
    {
      title: "Preferred Date",
      dataIndex: "preferredDate",
      key: "preferredDate",
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      title: "Preferred Time",
      dataIndex: "preferredTime",
      key: "preferredTime",
    },
    {
      title: "Description",
      dataIndex: "description",
      key: "description",
    },
    {
      title: "Meeting Type",
      dataIndex: "meetingType",
      key: "meetingType",
    },
  ];

  if (loading) {
    return <Spin tip="Loading schedules..." />;
  }

  if (error) {
    return <Alert message="Error" description={error} type="error" showIcon />;
  }

  return (
    <div>
      <h2>All Scheduled Meetings</h2>

      {/* Radio buttons for filtering by meeting type */}
      <div className="meeting-type-filter">
        <Radio.Group
          onChange={handleMeetingTypeChange}
          value={meetingType}
          defaultValue="all"
        >
          <Radio value="all">All Meetings</Radio>
          <Radio value="Google Meet">Google Meet</Radio>
          <Radio value="Over the Phone">Over the Phone</Radio>
        </Radio.Group>
      </div>

      {/* Table to display meetings */}
      <Table
        columns={columns}
        dataSource={filteredMeetings}
        rowKey={(record) => record._id}
        onRow={(record) => ({
          onClick: () => handleRowClick(record),
        })}
      />

      {/* Modal for sending the Google Meet link */}
      <Modal
        title="Send Google Meet Link"
        visible={isModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        {/* Admin selection dropdown */}
        {admins && admins.length > 0 ? (
          <Select
            style={{ width: "100%" }}
            placeholder="Select Admin"
            onChange={(value) => setSelectedAdmin(value)} // Store the admin ID
          >
            {admins.map((admin) => (
              <Option key={admin._id} value={admin._id}>
                {admin.name}
              </Option>
            ))}
          </Select>
        ) : (
          <p>No admins available</p>
        )}

        {/* Input for entering the meeting link */}
        <Input
          style={{ marginTop: "15px" }}
          placeholder="Enter Google Meet link"
          onChange={(e) => setMeetingLink(e.target.value)}
          value={meetingLink}
        />

        {/* Button to send the email */}
        <Button
          type="primary"
          style={{ marginTop: "15px" }}
          onClick={handleSendEmail}
        >
          Send Meeting Link
        </Button>
      </Modal>
    </div>
  );
};

export default SheduleList;
