// client/src/components/panels/TeacherDashboard.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import './TeacherDashboard.css';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [teacherInfo, setTeacherInfo] = useState(null);
  const [mentees, setMentees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/teacher/students');
      setStudents(res.data);
      
      // Get teacher info from token
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const { jwtDecode } = await import('jwt-decode');
          const decoded = jwtDecode(token);
          setTeacherInfo({ 
            email: decoded.user?.email || 'teacher@edu.com', 
            name: decoded.user?.name || decoded.user?.email?.split('@')[0] || 'Teacher',
            teacherId: decoded.user?.teacherId || decoded.user?.id?.substring(0, 5) || 'T0001' 
          });
        } catch (err) {
          // Try to get teacher info if endpoint exists
          try {
            const teacherRes = await api.get('/teacher/profile');
            setTeacherInfo(teacherRes.data);
          } catch (err2) {
            setTeacherInfo({ email: 'teacher@edu.com', name: 'Teacher', teacherId: 'T0001' });
          }
        }
      } else {
        setTeacherInfo({ email: 'teacher@edu.com', name: 'Teacher', teacherId: 'T0001' });
      }
      
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch data.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    // Fetch mentees count after initial data is loaded
    if (!loading) {
      const fetchMentees = async () => {
        try {
          const menteesRes = await api.get('/teacher/mentees');
          setMentees(menteesRes.data || []);
        } catch (err) {
          // If endpoint fails, mentees will be empty array (no mentees assigned yet)
          console.error('Error fetching mentees:', err);
          setMentees([]);
        }
      };
      fetchMentees();
    }
  }, [loading]);

  const handleLogout = () => {
    setShowProfileDropdown(false);
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="teacher-dashboard">
        <div className="loading-container">
          <i className="fas fa-spinner fa-spin"></i>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const teacherName = teacherInfo?.name || teacherInfo?.email?.split('@')[0] || 'Teacher';
  const teacherEmail = teacherInfo?.email || 'teacher@edu.com';
  const teacherId = teacherInfo?.teacherId || 'T0001';
  const assignedCourses = teacherInfo?.assignedCourses || ['CS101', 'CS305', 'CE401'];
  const totalStudents = students.length;
  const studentsMentored = mentees.length;
  const availableForMentorship = totalStudents - studentsMentored;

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
            <a href="#" className="nav-link active">Dashboard</a>
            <a href="#" className="nav-link">Help</a>
          </nav>
        </div>
        <div className="header-right">
          <div className="user-profile" onClick={() => setShowProfileDropdown(!showProfileDropdown)}>
            <i className="fas fa-user-circle"></i>
            <span className="user-name">{teacherName}</span>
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
                <i className="fas fa-chalkboard-teacher"></i>
              </div>
            </div>
            <div className="welcome-text">
              <h1 className="welcome-title">Welcome back, {teacherName}!</h1>
              <p className="welcome-description">
                Manage your academic responsibilities and mentor students.
              </p>
              <div className="tags-container">
                <div className="tag tag-teacher">
                  <i className="fas fa-user-tie"></i>
                  <span>Teacher</span>
                </div>
                <div className="tag tag-email">
                  <i className="fas fa-envelope"></i>
                  <span>{teacherEmail}</span>
                </div>
              </div>
              <div className="courses-container">
                {assignedCourses.map((course, index) => (
                  <span key={index} className="course-badge">{course}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="quick-info-card">
            <h3 className="quick-info-title">Quick Info</h3>
            <div className="quick-info-item">
              <span className="quick-info-label">Teacher ID</span>
              <span className="quick-info-value">{teacherId}</span>
            </div>
            <div className="quick-info-item">
              <span className="quick-info-label">Assigned Courses</span>
              <span className="quick-info-value">{assignedCourses.length}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Actions Section */}
      <section className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">Main Actions</h2>
          <p className="section-subtitle">
            Access your primary teaching and mentorship responsibilities
          </p>
        </div>

        <div className="main-actions-cards">
          <div className="action-card card-grades" onClick={() => navigate("/teacher/manage-grades-attendance")}>
            <div className="action-card-icon">
              <i className="fas fa-clipboard-check"></i>
            </div>
            <h3 className="action-card-title">Manage Grades & Attendance</h3>
            <p className="action-card-description">
              Enter and track student grades and attendance records for your assigned courses.
            </p>
            <button className="action-card-button" type="button">
              Access <i className="fas fa-arrow-right"></i>
            </button>
          </div>

          <div className="action-card card-mentorship" onClick={() => navigate("/teacher/mentorship-selection")}>
            <div className="action-card-icon">
              <i className="fas fa-users"></i>
            </div>
            <h3 className="action-card-title">Student Mentorship Selection</h3>
            <p className="action-card-description">
              Select and assign students for mentorship to provide personalized guidance and support.
            </p>
            <button className="action-card-button" type="button">
              Access <i className="fas fa-arrow-right"></i>
            </button>
          </div>
        </div>
      </section>

      {/* Overview Section */}
      <section className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">Overview</h2>
          <p className="section-subtitle">
            Quick statistics about your teaching responsibilities
          </p>
        </div>

        <div className="overview-cards">
          <div className="overview-card">
            <div className="overview-icon icon-blue">
              <i className="fas fa-user-graduate"></i>
            </div>
            <div className="overview-content">
              <h4 className="overview-title">Total Students</h4>
              <p className="overview-value">{totalStudents}</p>
            </div>
          </div>

          <div className="overview-card">
            <div className="overview-icon icon-green">
              <i className="fas fa-heart"></i>
            </div>
            <div className="overview-content">
              <h4 className="overview-title">Students Mentored</h4>
              <p className="overview-value">{studentsMentored}</p>
            </div>
          </div>

          <div className="overview-card">
            <div className="overview-icon icon-purple">
              <i className="fas fa-user-plus"></i>
            </div>
            <div className="overview-content">
              <h4 className="overview-title">Available for Mentorship</h4>
              <p className="overview-value">{availableForMentorship}</p>
            </div>
          </div>

          <div className="overview-card">
            <div className="overview-icon icon-orange">
              <i className="fas fa-book"></i>
            </div>
            <div className="overview-content">
              <h4 className="overview-title">Assigned Courses</h4>
              <p className="overview-value">{assignedCourses.length}</p>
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

export default TeacherDashboard;
