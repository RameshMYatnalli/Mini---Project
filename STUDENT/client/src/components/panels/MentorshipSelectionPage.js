// client/src/components/panels/MentorshipSelectionPage.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import './TeacherDashboard.css';

const MentorshipSelectionPage = () => {
  const navigate = useNavigate();
  const [mentees, setMentees] = useState([]);
  const [teacherInfo, setTeacherInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMentees = async () => {
    try {
      setLoading(true);
      setError('');
      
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

      // Get students assigned as mentees to this teacher
      try {
        const menteesRes = await api.get('/teacher/mentees');
        // Always set mentees, even if empty array (which is valid - no mentees assigned yet)
        const menteesData = Array.isArray(menteesRes.data) ? menteesRes.data : [];
        setMentees(menteesData);
        // Clear any previous errors if we got a successful response (even if empty)
        setError('');
      } catch (menteesErr) {
        // Check the error response
        const status = menteesErr.response?.status;
        const errorMsg = menteesErr.response?.data?.msg || menteesErr.message;
        
        // If it's a network error or the endpoint doesn't exist, just show empty state
        if (!status || status >= 500) {
          console.error('Error fetching mentees:', menteesErr);
          setMentees([]);
          // Don't show error for network issues - just show empty state
        } else {
          // For other errors, show message but still allow empty state
          console.error('Error fetching mentees:', errorMsg);
          setMentees([]);
        }
      }
      
      setLoading(false);
    } catch (err) {
      console.error('Error in fetchMentees:', err);
      setError('Failed to fetch mentees. Please try again.');
      setMentees([]);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMentees();
  }, []);

  if (loading) {
    return (
      <div className="teacher-dashboard">
        <div className="loading-container">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  const teacherName = teacherInfo?.name || teacherInfo?.email?.split('@')[0] || 'Teacher';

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
          <button className="btn-back" onClick={() => navigate("/teacher-dashboard")}>
            <i className="fas fa-arrow-left"></i>
            Back to Dashboard
          </button>
          <div>
            <h2 className="page-title">Student Mentorship Selection</h2>
            <p className="page-subtitle">View and manage your assigned mentees</p>
          </div>
        </div>

        {error && (
          <div className="message-container error">
            <i className="fas fa-exclamation-circle"></i>
            <p>{error}</p>
          </div>
        )}

        <div className="mentees-container">
          {mentees.length === 0 ? (
            <div className="empty-state">
              <i className="fas fa-users"></i>
              <p>No students have been assigned as your mentees yet.</p>
              <p style={{ marginTop: '1rem', fontSize: '0.9rem', color: '#6b7280' }}>
                Go to "Manage Grades & Attendance" to assign students as mentees.
              </p>
            </div>
          ) : (
            <div className="mentees-grid">
              {mentees.map((mentee) => (
                <div 
                  key={mentee._id} 
                  className="mentee-card"
                  onClick={() => navigate(`/teacher/mentee/${mentee._id}`)}
                >
                  <div className="mentee-card-header">
                    <div className="mentee-avatar">
                      <i className="fas fa-user-graduate"></i>
                    </div>
                    <div className="mentee-info">
                      <h3 className="mentee-name">{mentee.fullName || mentee.email?.split('@')[0] || 'Student'}</h3>
                      <p className="mentee-usn">USN: {mentee.studentId || 'N/A'}</p>
                      <p className="mentee-email">{mentee.email}</p>
                    </div>
                  </div>
                  <div className="mentee-card-footer">
                    <button className="mentee-view-button" type="button">
                      View Details <i className="fas fa-arrow-right"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default MentorshipSelectionPage;

