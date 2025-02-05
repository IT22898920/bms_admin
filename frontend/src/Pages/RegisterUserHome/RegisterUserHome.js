import React, { useState, useEffect } from "react";
import ProfessionalImage from "../../img/istockphoto-1916729901-1024x1024.jpg";
import MeetingImage from "../../img/pexels-cowomen-1058097-2041393.jpg";
import VisaImage from "../../img/pexels-cytonn-955395.jpg";
import TaxImage from "../../img/pexels-divinetechygirl-1181425.jpg";
import LicensingImage from "../../img/pexels-divinetechygirl-1181425.jpg";
import PayrollImage from "../../img/pexels-divinetechygirl-1181563.jpg";
import LOGO from "../../img/ll.png";
import BackgroundImage from "../../img/pexels-divinetechygirl-1181224.jpg";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Modal,
  Form,
  Input,
  Select,
  Button,
  Upload,
  Menu,
  Badge,
  Dropdown,
  message,
} from "antd";
import { UploadOutlined, BellOutlined } from "@ant-design/icons";
// Video Import
import Video from "../../assets/video.mp4";
import Video2 from "../../assets/Video2.mp4"; // Add the video path
import "./RegisterUserHome.css";
import backgroundVideo from "../../assets/backgroundVideo.mp4";

const { Option } = Select;

const RegisterUserHome = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [serviceNames, setServiceNames] = useState([]); // State for service names
  const [form] = Form.useForm(); // Ant Design form instance

  // Notifications
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    // Fetch logged-in user data
    const fetchUserData = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/users/getUser`,
          { withCredentials: true }
        );
        setUserData(response.data);
        form.setFieldsValue({ clientemail: response.data.email }); // Prefill clientemail
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    // Fetch service names from backend
    const fetchServiceNames = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/forms/service-names`,
          { withCredentials: true }
        );
        setServiceNames(response.data.data);
      } catch (error) {
        console.error("Error fetching service names:", error);
      }
    };

    // Fetch actual notifications
    const fetchNotifications = async () => {
      try {
        const response = await axios.get(
          `${process.env.REACT_APP_BACKEND_URL}/api/notifications`,
          { withCredentials: true }
        );
        const fetchedNotifications = response.data.notifications || [];
        setNotifications(fetchedNotifications);

        // Calculate how many are unread
        const count = fetchedNotifications.filter(
          (notif) => notif.isRead === false
        ).length;
        setUnreadCount(count);
      } catch (error) {
        console.error("Error fetching notifications:", error);
        message.error("Failed to fetch notifications.");
      }
    };

    fetchUserData();
    fetchServiceNames();
    fetchNotifications();
  }, [form]);

  const handleLogout = async () => {
    try {
      await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/users/logout`, {
        withCredentials: true,
      });
      navigate("/login"); // Redirect to login
    } catch (error) {
      console.error("Error logging out:", error);
    }
  };

  const showModal = () => {
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
  };

  // Submit new client service
  const onFinish = async (values) => {
    try {
      await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/api/client-service/create`,
        values,
        { withCredentials: true }
      );
      message.success("Client service submitted successfully!");
      setIsModalVisible(false);
    } catch (error) {
      console.error("Error submitting client service:", error);
      message.error("Failed to submit client service. Please try again.");
    }
  };

  return (
    <div className="landing-page">
      {/* Header */}
      <header className="header">
        <div className="logo">
          <Link to="/register-user-home">
            <img src={LOGO} alt="NEWCOM Logo" />
          </Link>
        </div>
        <nav>
          <ul className="nav-links">
            <li>About</li>
            <li>Contact</li>
            <li>Service</li>
          </ul>
        </nav>
        <div className="header-actions">
          {/* Badge around the bell icon */}
          <Link to="/notificationsClient">
            <Badge count={unreadCount} offset={[0, 0]}>
              <BellOutlined
                style={{
                  fontSize: "24px",
                  cursor: "pointer",
                  marginRight: "15px",
                  marginLeft: "20px",
                }}
              />
            </Badge>
          </Link>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
          <button className="enquire-btn">Enquire Now</button>
          <div className="profile-icon">
            <Link to="/user-profile">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="feather feather-user"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section with Video */}
      <section className="hero">
        <div className="hero-content">
          <h1>Professional Business Services to Help You Thrive</h1>
          <p>
            From visa processing to tax consultations, we handle the
            complexities so you can focus on growth.
          </p>
          <div class="button-btn-container">
            <button
              class="btn-btn-button"
              onClick={showModal}
              style={{
                width: "13rem",
                height: "4rem",
              }}
            >
              <h1
                className="h1-tag"
                style={{
                  fontSize: "20px", // Correct camelCase for font-size
                  color: "rgb(255, 255, 255)",
                  marginTop: "-4px", // Correct camelCase for margin-top
                  marginLeft: "-2px", // Correct camelCase for margin-left
                }}
              >
                Explore
              </h1>
            </button>
          </div>
        </div>
        <div className="hero-images">
          <div className="video-container">
            {/* Autoplay and Muted Attributes Added */}
            <video width="100%" height="auto" autoPlay muted loop>
              <source src={Video2} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
        </div>
      </section>

      {/* Modal for Form */}
      <Modal
        title="Client Service Management"
        visible={isModalVisible}
        onCancel={handleCancel}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            name="clientName"
            label="Client Name"
            rules={[
              { required: true, message: "Please enter the client's name" },
            ]}
          >
            <Input placeholder="Client Name" />
          </Form.Item>
          <Form.Item
            name="clientemail"
            label="Client Email"
            rules={[
              { required: true, message: "Please enter the client's email" },
              { type: "email", message: "Please enter a valid email address" },
            ]}
          >
            <Input placeholder="Client Email" disabled />
          </Form.Item>
          <Form.Item
            name="clientnumber"
            label="Client Contact Number"
            rules={[
              {
                required: true,
                message: "Please enter the client's contact number",
              },
            ]}
          >
            <Input placeholder="Client Contact Number" />
          </Form.Item>
          <Form.Item
            name="serviceName"
            label="Service Name"
            rules={[
              { required: true, message: "Please select a service name" },
            ]}
          >
            <Select placeholder="Select Service">
              {serviceNames.map((serviceName, index) => (
                <Option key={index} value={serviceName}>
                  {serviceName}
                </Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="serviceDescription" label="Service Description">
            <Input.TextArea rows={4} placeholder="Description of the service" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Submit Client Service
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      {/* About Us Section */}
      <section className="about-us">
        <div className="about-image">
          <img src={TaxImage} alt="About Us" />
        </div>
        <div className="about-content">
          <h2>About Us</h2>
          <p>
            We are a professional business service provider specializing in visa
            processing, tax consultations, business licensing, payroll
            management, and compliance services. With years of experience and a
            client-centric approach, we ensure seamless solutions tailored to
            your needs.
          </p>
        </div>
      </section>

      {/* Our Services Section */}
      <section className="our-services">
        <h2 className="ourservice">Our Services</h2>
        <div class="container">
          <div class="card__container">
            <article className="card__article">
              <div className="card__video-wrapper">
                <video className="card__video" autoPlay muted loop>
                  <source src={Video} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>

              <div className="card__data">
                <h2
                  className="card__title"
                  style={{
                    fontWeight: "bold",
                  }}
                >
                  Starry Night
                </h2>
                <div class="button-btn-container">
                  <button class="btn-btn-button" onClick={showModal}>
                    <h1
                      className="h1-tag"
                      style={{
                        fontSize: "11px",
                        color: "#fff",
                        marginTop: "-5px",
                        marginLeft: "-9px",
                      }}
                    >
                      Explore
                    </h1>
                  </button>
                </div>
              </div>
            </article>
            <article className="card__article">
              <div className="card__video-wrapper">
                <video className="card__video" autoPlay muted loop>
                  <source src={Video} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>

              <div className="card__data">
                <h2
                  className="card__title"
                  style={{
                    fontWeight: "bold",
                  }}
                >
                  Starry Night
                </h2>

                <div class="button-btn-container">
                  <button class="btn-btn-button" onClick={showModal}>
                    <h1
                      className="h1-tag"
                      style={{
                        fontSize: "11px",
                        color: "#fff",
                        marginTop: "-5px",
                        marginLeft: "-9px",
                      }}
                    >
                      Explore
                    </h1>
                  </button>
                </div>
              </div>
            </article>

            <article className="card__article">
              <div className="card__video-wrapper">
                <video className="card__video" autoPlay muted loop>
                  <source src={Video} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>

              <div className="card__data">
                <h2
                  className="card__title"
                  style={{
                    fontWeight: "bold",
                  }}
                >
                  Starry Night
                </h2>
                <div class="button-btn-container">
                  <button class="btn-btn-button" onClick={showModal}>
                    <h1
                      className="h1-tag"
                      style={{
                        fontSize: "11px",
                        color: "#fff",
                        marginTop: "-5px",
                        marginLeft: "-9px",
                      }}
                    >
                      Explore
                    </h1>
                  </button>
                </div>
              </div>
            </article>
            <article className="card__article">
              <div className="card__video-wrapper">
                <video className="card__video" autoPlay muted loop>
                  <source src={Video} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>

              <div className="card__data">
                <h2
                  className="card__title"
                  style={{
                    fontWeight: "bold",
                  }}
                >
                  Starry Night
                </h2>
                <div class="button-btn-container">
                  <button class="btn-btn-button" onClick={showModal}>
                    <h1
                      className="h1-tag"
                      style={{
                        fontSize: "11px",
                        color: "#fff",
                        marginTop: "-5px",
                        marginLeft: "-9px",
                      }}
                    >
                      Explore
                    </h1>
                  </button>
                </div>
              </div>
            </article>
            <article className="card__article">
              <div className="card__video-wrapper">
                <video className="card__video" autoPlay muted loop>
                  <source src={Video} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
              </div>

              <div className="card__data">
                <h2
                  className="card__title"
                  style={{
                    fontWeight: "bold",
                  }}
                >
                  Starry Night
                </h2>
                <div class="button-btn-container">
                  <button class="btn-btn-button" onClick={showModal}>
                    <h1
                      className="h1-tag"
                      style={{
                        fontSize: "11px",
                        color: "#fff",
                        marginTop: "-5px",
                        marginLeft: "-9px",
                      }}
                    >
                      Explore
                    </h1>
                  </button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section
        className="how-it-works"
        style={{
          textAlign: "center",
          padding: "3rem 1rem",
          fontFamily: "'Poppins', sans-serif",
        }}
      >
        <h2
          style={{
            fontSize: "2.5rem",
            color: "#0d47a1",
            marginBottom: "2rem",
            fontWeight: "600",
          }}
        >
          How It Works
        </h2>
        <div
          className="steps-container"
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "2rem",
            flexWrap: "wrap",
          }}
        >
          {[
            {
              step: "01",
              title: "Explore Our Services",
              description:
                "Browse through our range of services to find the right solution for your business.",
            },
            {
              step: "02",
              title: "Submit Your Inquiry",
              description:
                "Use our inquiry form to share your requirements with us and get started quickly.",
            },
            {
              step: "03",
              title: "Get Personalized Support",
              description:
                "Our experts will guide you step-by-step to achieve your desired results.",
            },
          ].map((item, index) => (
            <div
              key={index}
              className="step-card"
              style={{
                flex: "1 1 calc(30% - 1rem)",
                maxWidth: "350px",
                backgroundColor: "#ffffff",
                padding: "2rem",
                borderRadius: "15px",
                boxShadow: "0 8px 15px rgba(0, 0, 0, 0.15)",
                transition: "transform 0.4s ease, box-shadow 0.4s ease",
                overflow: "hidden",
                position: "relative",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-10px)";
                e.currentTarget.style.boxShadow =
                  "0 12px 20px rgba(0, 0, 0, 0.25)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow =
                  "0 8px 15px rgba(0, 0, 0, 0.15)";
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "-2rem",
                  right: "-2rem",
                  backgroundColor: "#0d47a1",
                  color: "#ffffff",
                  width: "80px",
                  height: "80px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "2rem",
                  fontWeight: "700",
                  boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)",
                }}
              >
                {item.step}
              </div>
              <h4
                style={{
                  fontSize: "1.5rem",
                  color: "#0d47a1",
                  marginBottom: "1rem",
                  fontWeight: "600",
                }}
              >
                {item.title}
              </h4>
              <p style={{ color: "#555", lineHeight: "1.8", fontSize: "1rem" }}>
                {item.description}
              </p>
              <div
                style={{
                  height: "4px",
                  width: "60px",
                  backgroundColor: "#90caf9",
                  marginTop: "1.5rem",
                  borderRadius: "2px",
                }}
              ></div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer-section">
        {/* Connect Section */}
        <div className="footer-connect">
          <video autoPlay muted loop>
            <source src={backgroundVideo} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
          <div className="footer-content">
            <h3 style={{ color: "white" }}>Have Questions? Let’s Connect!</h3>
            <div class="button-btn-container">
              <button
                class="btn-btn-button"
                style={{
                  width: "13rem",
                  height: "4rem",
                }}
              >
                <h1
                  className="h1-tag"
                  style={{
                    fontSize: "20px", // Correct camelCase for font-size
                    color: "rgb(255, 255, 255)",
                    marginTop: "-4px", // Correct camelCase for margin-top
                    marginLeft: "-2px", // Correct camelCase for margin-left
                  }}
                >
                  Contact
                </h1>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Info Section */}
        <div className="footer-info">
          <div className="footer-logo">
            <img src={LOGO} alt="NEWCOM Logo" />
            <p>
              We are a professional business service provider specializing in
              visa processing, tax consultations, business licensing, payroll
              management, and compliance services.
            </p>
          </div>
          <div className="footer-contact">
            <h4>Contact Us</h4>
            <p>Address: Office XYZ, Downtown, City, Country</p>
            <p>Phone: +1 234 567 890</p>
            <p>Email: info@gmail.com</p>
          </div>
          <div className="footer-links">
            <h4>Quick Links</h4>
            <ul>
              <li>About</li>
              <li>Services</li>
              <li>Contact</li>
            </ul>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <p>© 2024 NEWCOM. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default RegisterUserHome;
