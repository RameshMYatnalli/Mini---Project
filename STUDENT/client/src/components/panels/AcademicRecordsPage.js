// client/src/components/panels/AcademicRecordsPage.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";
import "./StudentDashboard.css";

const AcademicRecordsPage = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const { profile, marks } = dashboardData;
  const studentName = profile.personalDetails.fullName || "Student";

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
        <div className="page-header">
          <button className="btn-back" onClick={() => navigate("/student-dashboard")}>
            <i className="fas fa-arrow-left"></i>
            Back to Dashboard
          </button>
          <h2 className="page-title">Academic Records</h2>
        </div>

        <div className="page-content">
          {marks.length === 0 ? (
            <div className="no-data">
              <i className="fas fa-inbox"></i>
              <p>No marks have been entered yet.</p>
            </div>
          ) : (
            <div className="records-container">
              <table className="records-table">
                <thead>
                  <tr>
                    <th>Subject</th>
                    <th>Score</th>
                    <th>Entered By</th>
                  </tr>
                </thead>
                <tbody>
                  {marks.map((mark) => (
                    <tr key={mark._id}>
                      <td>
                        <i className="fas fa-book" style={{ marginRight: "0.5rem", color: "#4e7efc" }}></i>
                        {mark.subject}
                      </td>
                      <td>
                        <span className={`score-badge score-${mark.score >= 80 ? "high" : mark.score >= 60 ? "medium" : "low"}`}>
                          {mark.score}
                        </span>
                      </td>
                      <td>
                        <i className="fas fa-user-tie" style={{ marginRight: "0.5rem", color: "#6c757d" }}></i>
                        {mark.teacher?.email || "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AcademicRecordsPage;

