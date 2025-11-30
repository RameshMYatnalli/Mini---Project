// client/src/components/panels/AdminDashboard.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [pendingUsers, setPendingUsers] = useState([]);
  const [adminInfo, setAdminInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  const fetchPendingUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get("/admin/pending-users");
      setPendingUsers(res.data);
      setError("");
      
      // Try to get admin info if endpoint exists
      try {
        const adminRes = await api.get("/admin/profile");
        setAdminInfo(adminRes.data);
      } catch (err) {
        // If endpoint doesn't exist, use default
        setAdminInfo({ email: 'admin@edu.com', name: 'Administrator' });
      }
    } catch (err) {
      setError("Failed to fetch users. You may not be an admin.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const handleApprove = async (userId, newRole) => {
    if (
      !window.confirm(
        `Are you sure you want to approve this user as a ${newRole}?`
      )
    ) {
      return;
    }

    try {
      const body = { newRole };
      await api.put(`/admin/approve-user/${userId}`, body);
      setMessage(`User approved as ${newRole}!`);
      fetchPendingUsers();
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setError("Failed to approve user.");
      console.error(err);
      setTimeout(() => setError(""), 3000);
    }
  };

  const handleLogout = () => {
    setShowProfileDropdown(false);
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading-container">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const adminName = adminInfo?.name || adminInfo?.email?.split('@')[0] || 'Administrator';
  const adminEmail = adminInfo?.email || 'admin@edu.com';

  return (
    <div className="admin-dashboard">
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
            <span className="user-name">{adminName}</span>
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
          <div className="welcome-left">
            <div className="profile-picture-container">
              <div className="profile-picture-placeholder">
                <i className="fas fa-user-cog"></i>
              </div>
            </div>
            <div className="welcome-text">
              <h1 className="welcome-title">Welcome back, {adminName}!</h1>
              <p className="welcome-description">
                Manage user approvals, oversee the system, and maintain academic records from your dashboard.
              </p>
              <div className="tags-container">
                <div className="tag tag-admin">
                  <i className="fas fa-user-cog"></i>
                  <span>Administrator</span>
                </div>
                <div className="tag tag-email">
                  <i className="fas fa-envelope"></i>
                  <span>{adminEmail}</span>
                </div>
              </div>
            </div>
          </div>
          <div className="quick-info-card">
            <h3 className="quick-info-title">Quick Info</h3>
            <div className="quick-info-item">
              <span className="quick-info-label">Pending Approvals</span>
              <span className="quick-info-value">{pendingUsers.length}</span>
            </div>
            <div className="quick-info-item">
              <span className="quick-info-label">Total Users</span>
              <span className="quick-info-value">{pendingUsers.length}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Messages */}
      {message && (
        <div className="message-container success">
          <i className="fas fa-check-circle"></i>
          <p>{message}</p>
        </div>
      )}
      {error && (
        <div className="message-container error">
          <i className="fas fa-exclamation-circle"></i>
          <p>{error}</p>
        </div>
      )}

      {/* Dashboard Section */}
      <section className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">Pending Approvals</h2>
          <p className="section-subtitle">
            Review and approve pending user registrations
          </p>
        </div>

        <div className="approvals-container">
          {pendingUsers.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-inbox"></i>
              <p>No users are currently pending approval.</p>
            </div>
          ) : (
            <div className="users-table-container">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Email</th>
                    <th>Document</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingUsers.map((user) => (
                    <tr key={user._id}>
                      <td>
                        <div className="user-email">
                          <i className="fas fa-envelope"></i>
                          {user.email}
                        </div>
                      </td>
                      <td>
                        <a
                          href={user.uploadedDocument}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="document-link"
                        >
                          <i className="fas fa-file-alt"></i>
                          View Document
                        </a>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            onClick={() => handleApprove(user._id, "student")}
                            className="btn-approve btn-approve-student"
                          >
                            <i className="fas fa-user-graduate"></i>
                            Approve as Student
                          </button>
                          <button
                            onClick={() => handleApprove(user._id, "teacher")}
                            className="btn-approve btn-approve-teacher"
                          >
                            <i className="fas fa-chalkboard-teacher"></i>
                            Approve as Teacher
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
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

export default AdminDashboard;
