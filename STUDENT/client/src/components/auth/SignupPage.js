// client/src/components/auth/SignupPage.js
import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const SignupPage = () => {
  const navigate = useNavigate();

  // State for all form fields
  const [formData, setFormData] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    department: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [userType, setUserType] = useState("student");
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState("Upload a Document");

  // State for messages
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const { email, password, confirmPassword } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const onFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setFileName(selectedFile.name);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // --- IMPORTANT ---
    // Our backend API is still simple. It only accepts:
    // 1. email
    // 2. password
    // 3. uploadedDocument (as a text URL)
    //
    // For now, we will only send those fields.
    // The file upload UI works, but we are sending a "dummy" URL
    // until we build a real file upload server.

    const apiData = {
      email,
      password,
      uploadedDocument: file ? file.name : "dummy-file.pdf", // Send file name as dummy URL
    };

    try {
      const res = await axios.post("/api/auth/signup", apiData);
      setMessage(res.data.msg); // "Signup successful! ..."

      // Redirect to login after 2 seconds
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err.response.data.msg || "An error occurred.");
    }
  };

  return (
    <div id="signupPage" className="page active">
      <div className="signup-container">
        <div className="signup-form-card">
          <div className="form-header">
            <i className="fas fa-graduation-cap form-icon"></i>
            <h2 className="form-title">Student Mentoring System</h2>
          </div>

          <div className="user-type-selector">
            <button
              className={`user-type-btn ${
                userType === "student" ? "active" : ""
              }`}
              onClick={() => setUserType("student")}
            >
              <i className="fas fa-user-graduate"></i>
              <span>Student</span>
            </button>
            <button
              className={`user-type-btn ${
                userType === "teacher" ? "active" : ""
              }`}
              onClick={() => setUserType("teacher")}
            >
              <i className="fas fa-chalkboard-teacher"></i>
              <span>Teacher</span>
            </button>
          </div>

          {message && (
            <div
              style={{
                color: "green",
                textAlign: "center",
                marginBottom: "1rem",
              }}
            >
              {message}
            </div>
          )}
          {error && (
            <div
              style={{
                color: "red",
                textAlign: "center",
                marginBottom: "1rem",
              }}
            >
              {error}
            </div>
          )}

          <form className="signup-form" onSubmit={onSubmit}>
            <div className="name-row">
              <div className="input-group">
                <i className="fas fa-user input-icon"></i>
                <input
                  type="text"
                  name="firstName"
                  placeholder="First Name"
                  onChange={onChange}
                  required
                />
              </div>
              <div className="input-group">
                <i className="fas fa-user input-icon"></i>
                <input
                  type="text"
                  name="middleName"
                  placeholder="Middle Name"
                  onChange={onChange}
                />
              </div>
              <div className="input-group">
                <i className="fas fa-user input-icon"></i>
                <input
                  type="text"
                  name="lastName"
                  placeholder="Last Name"
                  onChange={onChange}
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <i className="fas fa-graduation-cap input-icon"></i>
              <select
                name="department"
                className="department-select"
                onChange={onChange}
                required
              >
                <option value="">Department</option>
                <option value="CSE">Computer Science and Engineering</option>
                <option value="ISE">Information Science and Engineering</option>
                <option value="AI">Artificial Intelligence</option>
                <option value="ECE">Electronics and Communication</option>
                {/* Add other options here */}
              </select>
              <i className="fas fa-chevron-down select-arrow"></i>
            </div>

            <div className="input-group">
              <i className="fas fa-envelope input-icon"></i>
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={email}
                onChange={onChange}
                required
              />
            </div>

            <div className="password-row">
              <div className="input-group">
                <i className="fas fa-lock input-icon"></i>
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={password}
                  onChange={onChange}
                  required
                />
              </div>
              <div className="input-group">
                <i className="fas fa-lock input-icon"></i>
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={onChange}
                  required
                />
              </div>
            </div>

            <div
              className="file-upload-area"
              onClick={() => document.querySelector(".file-input").click()}
            >
              <div className="upload-content">
                <i
                  className={`fas ${
                    file ? "fa-check-circle" : "fa-cloud-upload-alt"
                  } upload-icon`}
                ></i>
                <h3 className="upload-title">{fileName}</h3>
                {!file && (
                  <p className="upload-subtitle">
                    Admission proof / college ID
                  </p>
                )}
                <input
                  type="file"
                  className="file-input"
                  onChange={onFileChange}
                  accept=".pdf,.jpg,.jpeg,.png"
                />
              </div>
            </div>

            <button type="submit" className="signup-btn">
              <span>Sign Up</span>
            </button>
            <div className="form-footer">
              <Link
                className="footer-text"
                style={{ textDecoration: "none" }}
                to="/login"
              >
                Already have an account? Login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
