import React, { useState } from "react";
import axios from "axios";
import styles from "./auth.module.scss";
import loginImg from "../../assets/login.png";
import Card from "../../Components/card/Card";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Loader from "../../Components/loader/Loader";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();

  const loginUser = async (e) => {
    e.preventDefault();

    // Validation
    if (!email || !password) {
      return toast.error("All fields are required");
    }

    try {
      setIsLoading(true);
      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/api/users/login`,
        { email, password },
        { withCredentials: true } // Ensure cookies are sent/received
      );

      // Extract user role from the response
      const { role } = response.data;

      toast.success("Login successful!");

      // Redirect based on the user's role
      if (role === "admin") {
        navigate("/admin/dashboard"); // Redirect admin to the dashboard
      } else if (role === "client") {
        navigate("/register-user-home"); 
      } else if (role === "ScheduledMeetings") {
        navigate("/admin/SheduleList"); 
      } else if (role === "KYC_Management") {
        navigate("/admin/compliance-management/kyc-management");
      } else if (role === "BRN_Tracking") {
        navigate("/admin/compliance-management/brn-tracking");
      } else if (role === "ComplianceDocumentation") {
        navigate("/admin/compliance-management/compliance-documentation");
      } else if (role === "RegulatoryMonitoring") {
        navigate("/admin/compliance-management/regulatory-monitoring");
      } else if (role === "Collecting") {
        navigate("/admin/document-management");
      } else if (role === "Screening") {
        navigate("/admin/document-management");
      } else if (role === "Processing") {
        navigate("/admin/document-management");
      } else if (role === "Done") {
        navigate("/admin/document-management");
      } else {
        toast.error("Unknown role. Please contact support.");
      }
    } catch (error) {
      toast.error(
        error.response && error.response.data
          ? error.response.data.message
          : "Invalid email or password"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isLoading && <Loader />}
      <section className={`container ${styles.auth}`}>
        <div className={styles.img}>
          <img src={loginImg} alt="Login" width="400" />
        </div>

        <Card>
          <div className={styles.form}>
            <h2>Login</h2>

            <form onSubmit={loginUser}>
              <input
                type="email"
                placeholder="Email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                type="password"
                placeholder="Password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button type="submit" className="--btn --btn-primary --btn-block">
                Login
              </button>
            </form>

            <span className={styles.register}>
              <p>Don't have an account?</p>
              <Link to="/register">Register</Link>
            </span>
          </div>
        </Card>
      </section>
    </>
  );
};

export default Login;

