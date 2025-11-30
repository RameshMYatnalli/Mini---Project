// client/src/components/panels/AttendanceHistoryPage.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";
import "./StudentDashboard.css";

const AttendanceHistoryPage = () => {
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

  const { profile, attendance } = dashboardData;
  const studentName = profile.personalDetails.fullName || "Student";

  // Calculate attendance percentage
  const totalAttendance = attendance.length;
  const presentCount = attendance.filter((att) => att.status === "present").length;
  const attendancePercentage = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;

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
          <h2 className="page-title">Attendance History</h2>
        </div>

        <div className="page-content">
          <div className="attendance-summary">
            <div className="summary-item">
              <span className="summary-label">Total Sessions</span>
              <span className="summary-value">{totalAttendance}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Present</span>
              <span className="summary-value">{presentCount}</span>
            </div>
            <div className="summary-item">
              <span className="summary-label">Attendance Percentage</span>
              <span className="summary-value">{attendancePercentage}%</span>
            </div>
          </div>

          {attendance.length === 0 ? (
            <div className="no-data">
              <i className="fas fa-inbox"></i>
              <p>No attendance has been recorded yet.</p>
            </div>
          ) : (
            <div className="records-container">
              <table className="records-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((att) => (
                    <tr key={att._id}>
                      <td>{new Date(att.date).toLocaleDateString()}</td>
                      <td>
                        <span className={`status-badge status-${att.status}`}>
                          <i className={`fas fa-${att.status === "present" ? "check" : "times"}-circle`}></i>
                          {att.status.charAt(0).toUpperCase() + att.status.slice(1)}
                        </span>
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

export default AttendanceHistoryPage;

