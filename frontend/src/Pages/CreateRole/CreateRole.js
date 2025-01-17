import React, { useState } from "react";
import axios from "axios";
import styles from "../auth/auth.module.scss"; // Reuse styles from the example
import Card from "../../Components/card/Card"; // Reuse Card component
import Loader from "../../Components/loader/Loader"; // Reuse Loader component
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const initialState = {
  name: "",
};

const CreateRole = () => {
  const [formData, setFormData] = useState(initialState);
  const [isLoading, setIsLoading] = useState(false);

  const { name } = formData;

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Create role
  const createRole = async (e) => {
    e.preventDefault();

    // Validation
    if (!name) {
      return toast.error("Role name is required");
    }

    try {
      setIsLoading(true);
      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_URL}/api/role`,
        { name },
        { withCredentials: true } // Include cookies for authentication
      );
      toast.success(response.data.message); // Display success message
      setFormData(initialState); // Reset form
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to create role. Try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isLoading && <Loader />}
      <section className={`container ${styles.auth}`}>
        <Card>
          <div className={styles.form}>
            <h2>Create Role</h2>

            <form onSubmit={createRole}>
              <input
                type="text"
                placeholder="Role Name"
                required
                name="name"
                value={name}
                onChange={handleInputChange}
              />
              <button type="submit" className="--btn --btn-primary --btn-block">
                Create Role
              </button>
            </form>
          </div>
        </Card>
      </section>
    </>
  );
};

export default CreateRole;
