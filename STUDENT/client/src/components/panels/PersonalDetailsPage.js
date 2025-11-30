// client/src/components/panels/PersonalDetailsPage.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";
import "./StudentDashboard.css";

const PersonalDetailsPage = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [personalDetails, setPersonalDetails] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    address: "",
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get("/student/my-dashboard");
        setDashboardData(res.data);
        const profile = res.data.profile;
        const fullName = profile.personalDetails.fullName || "";
        const nameParts = fullName.split(" ");
        setPersonalDetails({
          firstName: nameParts[0] || "",
          lastName: nameParts.slice(1).join(" ") || "",
          email: profile.email || "",
          phone: profile.personalDetails.phone || "",
          dateOfBirth: profile.personalDetails.dateOfBirth || "",
          address: profile.personalDetails.address || "",
        });
        setProfilePicturePreview(profile.profilePicture || null);
        setLoading(false);
      } catch (err) {
        setError("Failed to fetch student data.");
        setLoading(false);
        console.error(err);
      }
    };
    fetchDashboard();
  }, []);

  const onChange = (e) => {
    setPersonalDetails({ ...personalDetails, [e.target.name]: e.target.value });
  };

  const onFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("File size must be less than 5MB");
        return;
      }
      setProfilePicture(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicturePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onRemovePicture = () => {
    setProfilePicture(null);
    setProfilePicturePreview(null);
  };

  const onSaveDetails = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      const formData = {
        fullName: `${personalDetails.firstName} ${personalDetails.lastName}`.trim(),
        phone: personalDetails.phone,
        address: personalDetails.address,
        dateOfBirth: personalDetails.dateOfBirth,
      };
      
      const res = await api.put(
        "/student/update-personal-details",
        formData
      );
      setDashboardData({ ...dashboardData, profile: res.data });
      setMessage("Personal details updated successfully!");
      setTimeout(() => {
        navigate("/student-dashboard");
      }, 1500);
    } catch (err) {
      setError("Failed to update details.");
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="student-dashboard">
        <div className="loading-container">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  const { profile } = dashboardData || {};
  const studentName = profile?.personalDetails?.fullName || "Student";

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
            <a href="#" onClick={(e) => { e.preventDefault(); navigate("/student-dashboard"); }} className="nav-link">Dashboard</a>
            <a href="#" className="nav-link">Help</a>
          </nav>
        </div>
        <div className="header-right">
          <div className="user-profile">
            <i className="fas fa-user-circle"></i>
            <span className="user-name">{studentName}</span>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <section className="dashboard-section">
        <div className="page-header-simple">
          <h2 className="page-title">Edit Personal Details</h2>
          <p className="page-subtitle">Update your personal information and profile picture</p>
        </div>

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

        <form onSubmit={onSaveDetails}>
          {/* Profile Picture Section */}
          <div className="form-section-card">
            <h3 className="form-section-title">Profile Picture</h3>
            <p className="form-section-description">
              Upload a new profile picture or keep your current one
            </p>
            <div className="profile-picture-section">
              <div className="profile-picture-display">
                {profilePicturePreview ? (
                  <img src={profilePicturePreview} alt="Profile" className="profile-picture-img" />
                ) : (
                  <div className="profile-picture-placeholder-large">
                    <i className="fas fa-user"></i>
                  </div>
                )}
                <div className="profile-picture-info">
                  <p className="profile-picture-label">Current Profile Picture</p>
                  <p className="profile-picture-specs">Max 5MB, JPEG/PNG/GIF/WebP</p>
                </div>
              </div>
              <div className="profile-picture-actions">
                <label className="btn-upload">
                  <i className="fas fa-upload"></i>
                  Choose New Picture
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={onFileChange}
                    style={{ display: "none" }}
                  />
                </label>
                <button type="button" className="btn-remove" onClick={onRemovePicture}>
                  <i className="fas fa-trash"></i>
                  Remove Picture
                </button>
              </div>
            </div>
            <div className="file-specs">
              <p><strong>Supported formats:</strong> JPEG, PNG, GIF, WebP</p>
              <p><strong>Maximum file size:</strong> 5MB</p>
              <p><strong>Recommended size:</strong> 400x400 pixels</p>
            </div>
          </div>

          {/* Personal Information Section */}
          <div className="form-section-card">
            <h3 className="form-section-title">Personal Information</h3>
            <p className="form-section-description">
              Update your basic personal details
            </p>
            <div className="personal-info-form">
              <div className="form-row">
                <div className="form-group">
                  <label>First Name <span className="required">*</span></label>
                  <input
                    type="text"
                    name="firstName"
                    value={personalDetails.firstName}
                    onChange={onChange}
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Last Name <span className="required">*</span></label>
                  <input
                    type="text"
                    name="lastName"
                    value={personalDetails.lastName}
                    onChange={onChange}
                    className="form-input"
                    required
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Email Address <span className="required">*</span></label>
                  <input
                    type="email"
                    name="email"
                    value={personalDetails.email}
                    onChange={onChange}
                    className="form-input"
                    required
                    disabled
                  />
                </div>
                <div className="form-group">
                  <label>Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    value={personalDetails.phone}
                    onChange={onChange}
                    className="form-input"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Date of Birth</label>
                  <div className="date-input-wrapper">
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={personalDetails.dateOfBirth}
                      onChange={onChange}
                      className="form-input"
                    />
                    <i className="fas fa-calendar date-icon"></i>
                  </div>
                </div>
                <div className="form-group form-group-full">
                  <label>Address</label>
                  <input
                    type="text"
                    name="address"
                    value={personalDetails.address}
                    onChange={onChange}
                    className="form-input"
                    placeholder="123 University Ave, Cityville, CA 90210"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-submit">
              <i className="fas fa-save"></i>
              Save Changes
            </button>
            <button type="button" className="btn-cancel" onClick={() => navigate("/student-dashboard")}>
              Cancel
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default PersonalDetailsPage;
