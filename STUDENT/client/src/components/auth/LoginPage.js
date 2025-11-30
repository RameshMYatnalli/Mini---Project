// client/src/components/auth/LoginPage.js
import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom"; // Import Link
import { jwtDecode } from "jwt-decode";

const LoginPage = () => {
  const navigate = useNavigate();

  // This state is for our form data
  const [formData, setFormData] = useState({
    identifier: "",
    password: "",
  });
  const [error, setError] = useState("");

  // This state is for your new UI
  const [userType, setUserType] = useState("student");
  const [showPassword, setShowPassword] = useState(false);

  const { identifier, password } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // This is our existing API submit logic
  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // Support login by email or USN via `identifier`
      const res = await axios.post("/api/auth/login", { identifier, password });
      const { token } = res.data;
      localStorage.setItem("token", token);

      const decodedToken = jwtDecode(token);
      const userRole = decodedToken.user.role;

      // Redirect to the correct dashboard
      if (userRole === "admin") navigate("/admin-dashboard");
      else if (userRole === "teacher") navigate("/teacher-dashboard");
      else if (userRole === "student") navigate("/student-dashboard");
      else setError("Login successful, but role is unknown.");
    } catch (err) {
      setError(err?.response?.data?.msg || "Invalid credentials.");
    }
  };

  // A helper function to get the placeholder text
  const getPlaceholder = () => {
    if (userType === "teacher") return "Teacher Email";
    if (userType === "admin") return "Admin Email";
    return "Student Email or USN";
  };

  return (
    <div id="loginPage" className="page active">
      <div className="login-container">
        <div className="brand-section">
          <h1 className="brand-name">MENTEXA</h1>
        </div>
        <div className="login-form-section">
          <div className="form-card">
            <div className="form-header">
              <i className="fas fa-graduation-cap form-icon"></i>
              <h2 className="form-title">Student Mentoring System</h2>
            </div>

            {/* This is your user-type selector, now powered by React state */}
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
              <button
                className={`user-type-btn ${
                  userType === "admin" ? "active" : ""
                }`}
                onClick={() => setUserType("admin")}
              >
                <i className="fas fa-user-cog"></i>
                <span>Admin</span>
              </button>
            </div>

            {/* This is our API-connected login form */}
            <form className="login-form" onSubmit={onSubmit}>
              {error && (
                <p
                  style={{
                    color: "red",
                    textAlign: "center",
                    marginBottom: "1rem",
                  }}
                >
                  {error}
                </p>
              )}

              <div className="input-group">
                <i className="fas fa-user input-icon"></i>
                {/* Email or USN */}
                <input
                  type="text"
                  name="identifier"
                  placeholder={getPlaceholder()}
                  value={identifier}
                  onChange={onChange}
                  required
                />
              </div>

              <div className="input-group password-toggle">
                <i className="fas fa-lock input-icon"></i>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Password"
                  value={password}
                  onChange={onChange}
                  required
                />
                {/* This password toggle is now powered by React state */}
                <i
                  className={`fas toggle-password ${
                    showPassword ? "fa-eye-slash" : "fa-eye"
                  }`}
                  onClick={() => setShowPassword(!showPassword)}
                ></i>
              </div>

              <button type="submit" className="login-btn">
                <i className="fas fa-arrow-right"></i>
                <span>Login</span>
              </button>
            </form>

            <div className="form-footer">
              {/* Use <Link> from React Router for navigation */}
              <p className="footer-text">
                <Link to="/signup">Don't have an account? Sign up</Link>
              </p>
              <p className="footer-text">Forgot password?</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
