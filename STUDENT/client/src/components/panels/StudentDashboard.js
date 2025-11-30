// client/src/components/panels/StudentDashboard.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";
import "./StudentDashboard.css";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get("/student/my-dashboard");
        setDashboardData(res.data);
        setLoading(false);
      } catch (err) {
        setError("Failed to fetch student data.");
        setLoading(false);
        console.error(err);
      }
    };
    fetchDashboard();
  }, []);

  const handleLogout = () => {
    setShowProfileDropdown(false);
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="student-dashboard">
        <div className="loading-container">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <div className="student-dashboard">
        <div className="error-container">
          <i className="fas fa-exclamation-circle"></i>
          <p>{error || "No data found."}</p>
        </div>
      </div>
    );
  }

  const { profile } = dashboardData;
  const studentName = profile.personalDetails.fullName || "Student";
  const studentId = profile.academicDetails.studentId || "N/A";
  const email = profile.email || "N/A";
  const phone = profile.personalDetails.phone || "N/A";
  const profilePicture = profile.profilePicture || null;

  return (
    <div className="student-dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-left">
          <div className="logo">
            <div className="logo-icon">
              <i className="fas fa-graduation-cap"></i>
            </div>
            <span className="logo-text">MENTEXA</span>
          </div>
          <nav className="header-nav">
            <a href="#" className="nav-link active">Dashboard</a>
            <a href="#" className="nav-link">Help</a>
          </nav>
        </div>
        <div className="header-right">
          <div className="user-profile" onClick={() => setShowProfileDropdown(!showProfileDropdown)}>
            <i className="fas fa-user-circle"></i>
            <span className="user-name">{studentName}</span>
            <i className={`fas fa-chevron-${showProfileDropdown ? "up" : "down"}`}></i>
          </div>
          {showProfileDropdown && (
            <div className="profile-dropdown">
              <div className="dropdown-item">Profile Settings</div>
              <div className="dropdown-item">Account</div>
              <div className="dropdown-divider"></div>
              <div className="dropdown-item logout-item" onClick={handleLogout}>
                <i className="fas fa-sign-out-alt"></i>
                Logout
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Welcome Section */}
      <section className="welcome-section">
        <div className="welcome-content">
          <div className="profile-picture-container">
            {profilePicture ? (
              <img src={profilePicture} alt={studentName} className="profile-picture" />
            ) : (
              <div className="profile-picture-placeholder">
                <i className="fas fa-user"></i>
              </div>
            )}
          </div>
          <div className="welcome-text">
            <h1 className="welcome-title">Welcome back, {studentName}!</h1>
            <p className="welcome-description">
              Here's your academic dashboard. Manage your profile and track your progress.
            </p>
            <div className="student-badge">
              <i className="fas fa-user-graduate"></i>
              <span>Student</span>
              <span className="student-id">ID: {studentId}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Section */}
      <section className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">Dashboard</h2>
          <p className="section-subtitle">
            Access your academic information and manage your profile
          </p>
        </div>

        {/* Main Cards */}
        <div className="main-cards">
          <div className="main-card card-personal" onClick={() => navigate("/student/personal-details")}>
            <div className="card-icon">
              <i className="fas fa-user-cog"></i>
            </div>
            <h3 className="card-title">Personal Details</h3>
            <p className="card-description">
              View and edit your personal information including contact details and profile picture.
            </p>
            <button className="card-button" type="button">
              Edit Profile <i className="fas fa-arrow-right"></i>
            </button>
          </div>

          <div className="main-card card-academic" onClick={() => navigate("/student/academic-records")}>
            <div className="card-icon">
              <i className="fas fa-book-open"></i>
            </div>
            <h3 className="card-title">Academic Records</h3>
            <p className="card-description">
              Review your grades, courses, and academic performance across all semesters.
            </p>
            <button className="card-button" type="button">
              View Records <i className="fas fa-arrow-right"></i>
            </button>
          </div>

          <div className="main-card card-attendance" onClick={() => navigate("/student/attendance-history")}>
            <div className="card-icon">
              <i className="fas fa-calendar-check"></i>
            </div>
            <h3 className="card-title">Attendance History</h3>
            <p className="card-description">
              Check your attendance percentage and detailed session-by-session records.
            </p>
            <button className="card-button" type="button">
              View Attendance <i className="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>

        {/* Contact Information Cards */}
        <div className="contact-cards">
          <div className="contact-card card-id">
            <div className="contact-card-content">
              <div className="contact-info">
                <h4 className="contact-title">Student ID</h4>
                <p className="contact-value">{studentId}</p>
              </div>
              <i className="fas fa-info-circle contact-icon"></i>
            </div>
          </div>

          <div className="contact-card card-email">
            <div className="contact-card-content">
              <div className="contact-info">
                <h4 className="contact-title">Email</h4>
                <p className="contact-value">{email}</p>
              </div>
              <i className="fas fa-envelope contact-icon"></i>
            </div>
          </div>

          <div className="contact-card card-phone">
            <div className="contact-card-content">
              <div className="contact-info">
                <h4 className="contact-title">Phone</h4>
                <p className="contact-value">{phone}</p>
              </div>
              <i className="fas fa-phone contact-icon"></i>
            </div>
          </div>
        </div>

      </section>

      {/* Footer */}
      <footer className="dashboard-footer">
        <div className="footer-content">
          <p className="footer-copyright">© 2025 MENTEXA. All rights reserved.</p>
          <div className="footer-links">
            <a href="#about">About Us</a>
            <a href="#contact">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default StudentDashboard;
