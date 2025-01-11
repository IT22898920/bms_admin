import React, { useEffect, useState } from "react";
import { List, Button, message } from "antd";
import axios from "axios";
import { Link } from "react-router-dom";

const NotificationsClient = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/notifications`,
          { withCredentials: true }
        );
        setNotifications(response.data.notifications);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };

    fetchNotifications();
  }, []);

  const markAsRead = async (id) => {
    try {
      await axios.put(
        `${process.env.REACT_APP_BACKEND_URL}/api/notifications/${id}`,
        {},
        { withCredentials: true }
      );
      message.success("Notification marked as read");
      setNotifications((prev) =>
        prev.map((notif) =>
          notif._id === id ? { ...notif, isRead: true } : notif
        )
      );
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  return (
    <div>
      <h2>Notifications</h2>
      <List
        bordered
        dataSource={notifications}
        renderItem={(notification) => (
          <List.Item
            actions={[
              <Button type="link" onClick={() => markAsRead(notification._id)}>
                Mark as Read
              </Button>,
              <Link to={`/correction-form/${notification.documentId}`}>
                Fill Form
              </Link>,
            ]}
          >
            <span
              style={{ fontWeight: notification.isRead ? "normal" : "bold" }}
            >
              {notification.message}
            </span>
          </List.Item>
        )}
      />
    </div>
  );
};

export default NotificationsClient;
