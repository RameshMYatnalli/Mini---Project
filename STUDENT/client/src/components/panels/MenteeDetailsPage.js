// client/src/components/panels/MenteeDetailsPage.js
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../utils/api';
import './TeacherDashboard.css';

const MenteeDetailsPage = () => {
  const navigate = useNavigate();
  const { menteeId } = useParams();
  const [menteeData, setMenteeData] = useState(null);
  const [teacherInfo, setTeacherInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('personal'); // 'personal', 'academic', 'attendance'

  const fetchMenteeData = async () => {
    try {
      setLoading(true);
      
      // Get teacher info
      try {
        const teacherRes = await api.get('/teacher/profile');
        setTeacherInfo(teacherRes.data);
      } catch (err) {
        const token = localStorage.getItem('token');
        if (token) {
          const { jwtDecode } = await import('jwt-decode');
          const decoded = jwtDecode(token);
          setTeacherInfo({ 
            email: decoded.user?.email || 'teacher@edu.com', 
            name: decoded.user?.name || decoded.user?.email?.split('@')[0] || 'Teacher'
          });
        } else {
          setTeacherInfo({ email: 'teacher@edu.com', name: 'Teacher' });
        }
      }

      // Get mentee details from teacher endpoint
      const res = await api.get(`/teacher/mentee/${menteeId}`);
      setMenteeData(res.data);
      
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch mentee data.');
      setLoading(false);
      console.error(err);
    }
  };

  useEffect(() => {
    if (menteeId) {
      fetchMenteeData();
    }
  }, [menteeId]);

  if (loading) {
    return (
      <div className="teacher-dashboard">
        <div className="loading-container">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading mentee details...</p>
        </div>
      </div>
    );
  }

  if (error || !menteeData) {
    return (
      <div className="teacher-dashboard">
        <div className="error-container">
          <i className="fas fa-exclamation-circle"></i>
          <p>{error || "No data found."}</p>
          <button className="btn-back" onClick={() => navigate("/teacher/mentorship")} style={{ marginTop: '1rem' }}>
            Back to Mentees
          </button>
        </div>
      </div>
    );
  }

  const teacherName = teacherInfo?.name || teacherInfo?.email?.split('@')[0] || 'Teacher';
  const { profile, marks, attendance } = menteeData;
  const studentName = profile?.personalDetails?.fullName || profile?.email?.split('@')[0] || 'Student';
  const studentId = profile?.academicDetails?.studentId || 'N/A';
  const email = profile?.email || 'N/A';
  const phone = profile?.personalDetails?.phone || 'N/A';
  const address = profile?.personalDetails?.address || 'N/A';

  // Calculate attendance
  const totalAttendance = attendance?.length || 0;
  const presentCount = attendance?.filter((att) => att.status === "present").length || 0;
  const attendancePercentage = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;

  return (
    <div className="teacher-dashboard">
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
            <a href="#" onClick={(e) => { e.preventDefault(); navigate("/teacher-dashboard"); }} className="nav-link">Dashboard</a>
            <a href="#" className="nav-link">Help</a>
          </nav>
        </div>
        <div className="header-right">
          <div className="user-profile">
            <i className="fas fa-user-circle"></i>
            <span className="user-name">{teacherName}</span>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <section className="dashboard-section">
        <div className="page-header">
          <button className="btn-back" onClick={() => navigate("/teacher/mentorship")}>
            <i className="fas fa-arrow-left"></i>
            Back to Mentees
          </button>
          <div>
            <h2 className="page-title">Mentee Details: {studentName}</h2>
            <p className="page-subtitle">View personal information, academic records, and attendance</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs-container">
          <button 
            className={`tab-button ${activeTab === 'personal' ? 'active' : ''}`}
            onClick={() => setActiveTab('personal')}
          >
            <i className="fas fa-user"></i>
            Personal Details
          </button>
          <button 
            className={`tab-button ${activeTab === 'academic' ? 'active' : ''}`}
            onClick={() => setActiveTab('academic')}
          >
            <i className="fas fa-graduation-cap"></i>
            Academic Details
          </button>
          <button 
            className={`tab-button ${activeTab === 'attendance' ? 'active' : ''}`}
            onClick={() => setActiveTab('attendance')}
          >
            <i className="fas fa-calendar-check"></i>
            Attendance Overall
          </button>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {/* Personal Details Tab */}
          {activeTab === 'personal' && (
            <div className="form-section-card">
              <h3 className="form-section-title">Personal Information</h3>
              <div className="details-grid">
                <div className="detail-item">
                  <label>Full Name</label>
                  <p>{studentName}</p>
                </div>
                <div className="detail-item">
                  <label>Email Address</label>
                  <p>{email}</p>
                </div>
                <div className="detail-item">
                  <label>Phone Number</label>
                  <p>{phone || 'N/A'}</p>
                </div>
                <div className="detail-item">
                  <label>Address</label>
                  <p>{address || 'N/A'}</p>
                </div>
                <div className="detail-item">
                  <label>Student ID</label>
                  <p>{studentId}</p>
                </div>
              </div>
            </div>
          )}

          {/* Academic Details Tab */}
          {activeTab === 'academic' && (
            <div className="form-section-card">
              <h3 className="form-section-title">Academic Records</h3>
              {marks && marks.length > 0 ? (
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
              ) : (
                <div className="no-data">
                  <i className="fas fa-inbox"></i>
                  <p>No marks have been entered yet.</p>
                </div>
              )}
            </div>
          )}

          {/* Attendance Overall Tab */}
          {activeTab === 'attendance' && (
            <div className="form-section-card">
              <h3 className="form-section-title">Attendance Overall</h3>
              <div className="attendance-summary-large">
                <div className="summary-card">
                  <div className="summary-icon">
                    <i className="fas fa-calendar-alt"></i>
                  </div>
                  <div className="summary-content">
                    <span className="summary-label">Total Sessions</span>
                    <span className="summary-value-large">{totalAttendance}</span>
                  </div>
                </div>
                <div className="summary-card">
                  <div className="summary-icon">
                    <i className="fas fa-check-circle"></i>
                  </div>
                  <div className="summary-content">
                    <span className="summary-label">Present</span>
                    <span className="summary-value-large">{presentCount}</span>
                  </div>
                </div>
                <div className="summary-card">
                  <div className="summary-icon">
                    <i className="fas fa-percentage"></i>
                  </div>
                  <div className="summary-content">
                    <span className="summary-label">Attendance Percentage</span>
                    <span className="summary-value-large">{attendancePercentage}%</span>
                  </div>
                </div>
              </div>
              {attendance && attendance.length > 0 ? (
                <div className="records-container" style={{ marginTop: '2rem' }}>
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
              ) : (
                <div className="no-data">
                  <i className="fas fa-inbox"></i>
                  <p>No attendance has been recorded yet.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default MenteeDetailsPage;

