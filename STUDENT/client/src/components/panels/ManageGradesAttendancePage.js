// client/src/components/panels/ManageGradesAttendancePage.js
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import './TeacherDashboard.css';

const ManageGradesAttendancePage = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [teacherInfo, setTeacherInfo] = useState(null);
  const [activeTab, setActiveTab] = useState('marks'); // 'marks', 'attendance', 'mentees'
  const [markForm, setMarkForm] = useState({
    studentId: '',
    subject: '',
    score: '',
  });
  const [attendanceForm, setAttendanceForm] = useState({
    studentId: '',
    date: '',
    status: 'present',
  });
  const [menteeForm, setMenteeForm] = useState({ studentId: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/teacher/students');
      setStudents(res.data);
      
      // Try to get teacher info
      try {
        const teacherRes = await api.get('/teacher/profile');
        setTeacherInfo(teacherRes.data);
      } catch (err) {
        // Get from token if endpoint doesn't exist
        const token = localStorage.getItem('token');
        if (token) {
          const { jwtDecode } = await import('jwt-decode');
          const decoded = jwtDecode(token);
          setTeacherInfo({ 
            email: decoded.user?.email || 'teacher@edu.com', 
            name: decoded.user?.name || decoded.user?.email?.split('@')[0] || 'Teacher',
            teacherId: decoded.user?.teacherId || 'T0001' 
          });
        } else {
          setTeacherInfo({ email: 'teacher@edu.com', name: 'Teacher', teacherId: 'T0001' });
        }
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

  const onMarkFormChange = (e) =>
    setMarkForm({ ...markForm, [e.target.name]: e.target.value });
  const onAttendanceFormChange = (e) =>
    setAttendanceForm({ ...attendanceForm, [e.target.name]: e.target.value });
  const onMenteeFormChange = (e) =>
    setMenteeForm({ ...menteeForm, [e.target.name]: e.target.value });

  const onAddMark = async (e) => {
    e.preventDefault();
    clearMessages();
    try {
      await api.post('/teacher/add-mark', {
        studentId: markForm.studentId,
        subject: markForm.subject,
        score: Number(markForm.score),
      });
      setMessage('Mark added successfully!');
      setMarkForm({ studentId: '', subject: '', score: '' });
      fetchData();
    } catch (err) {
      setError('Failed to add mark.');
    }
  };

  const onAddAttendance = async (e) => {
    e.preventDefault();
    clearMessages();
    try {
      await api.post('/teacher/add-attendance', attendanceForm);
      setMessage('Attendance added successfully!');
      setAttendanceForm({ studentId: '', date: '', status: 'present' });
      fetchData();
    } catch (err) {
      setError('Failed to add attendance.');
    }
  };

  const onAssignMentee = async (e) => {
    e.preventDefault();
    clearMessages();
    if (!menteeForm.studentId) return setError('Please select a student.');

    try {
      await api.put(`/teacher/assign-mentee/${menteeForm.studentId}`);
      setMessage("Student assigned as mentee!");
      setMenteeForm({ studentId: "" });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to assign mentee.");
    }
  };

  const clearMessages = () => {
    setError('');
    setMessage('');
  };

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
  const studentOptions = (
    <>
      <option value="">Select Student</option>
      {students.map((s) => (
        <option key={s._id} value={s._id}>
          {s.email}
        </option>
      ))}
    </>
  );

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
            <h2 className="page-title">Manage Grades & Attendance</h2>
            <p className="page-subtitle">Enter student marks, record attendance, and assign mentees</p>
          </div>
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

        {/* Tabs */}
        <div className="tabs-container">
          <button 
            className={`tab-button ${activeTab === 'marks' ? 'active' : ''}`}
            onClick={() => setActiveTab('marks')}
          >
            <i className="fas fa-edit"></i>
            Enter Marks
          </button>
          <button 
            className={`tab-button ${activeTab === 'attendance' ? 'active' : ''}`}
            onClick={() => setActiveTab('attendance')}
          >
            <i className="fas fa-calendar-check"></i>
            Record Attendance
          </button>
          <button 
            className={`tab-button ${activeTab === 'mentees' ? 'active' : ''}`}
            onClick={() => setActiveTab('mentees')}
          >
            <i className="fas fa-user-plus"></i>
            Assign Mentees
          </button>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {/* Enter Marks Tab */}
          {activeTab === 'marks' && (
            <div className="form-section-card">
              <h3 className="form-section-title">Enter Student Marks</h3>
              <form onSubmit={onAddMark} className="teacher-form">
                <div className="form-group">
                  <label>Student <span className="required">*</span></label>
                  <select
                    name="studentId"
                    value={markForm.studentId}
                    onChange={onMarkFormChange}
                    className="form-select"
                    required
                  >
                    {studentOptions}
                  </select>
                </div>
                <div className="form-group">
                  <label>Subject <span className="required">*</span></label>
                  <input
                    type="text"
                    name="subject"
                    value={markForm.subject}
                    placeholder="e.g., Data Structures"
                    onChange={onMarkFormChange}
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Score <span className="required">*</span></label>
                  <input
                    type="number"
                    name="score"
                    value={markForm.score}
                    placeholder="e.g., 85"
                    onChange={onMarkFormChange}
                    className="form-input"
                    required
                    min="0"
                    max="100"
                  />
                </div>
                <button type="submit" className="btn-submit">
                  <i className="fas fa-plus-circle"></i>
                  Add Mark
                </button>
              </form>
            </div>
          )}

          {/* Record Attendance Tab */}
          {activeTab === 'attendance' && (
            <div className="form-section-card">
              <h3 className="form-section-title">Record Student Attendance</h3>
              <form onSubmit={onAddAttendance} className="teacher-form">
                <div className="form-group">
                  <label>Student <span className="required">*</span></label>
                  <select
                    name="studentId"
                    value={attendanceForm.studentId}
                    onChange={onAttendanceFormChange}
                    className="form-select"
                    required
                  >
                    {studentOptions}
                  </select>
                </div>
                <div className="form-group">
                  <label>Date <span className="required">*</span></label>
                  <input
                    type="date"
                    name="date"
                    value={attendanceForm.date}
                    onChange={onAttendanceFormChange}
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Status <span className="required">*</span></label>
                  <select
                    name="status"
                    value={attendanceForm.status}
                    onChange={onAttendanceFormChange}
                    className="form-select"
                    required
                  >
                    <option value="present">Present</option>
                    <option value="absent">Absent</option>
                  </select>
                </div>
                <button type="submit" className="btn-submit">
                  <i className="fas fa-check"></i>
                  Add Attendance
                </button>
              </form>
            </div>
          )}

          {/* Assign Mentees Tab */}
          {activeTab === 'mentees' && (
            <div className="form-section-card">
              <h3 className="form-section-title">Assign Students as Mentees</h3>
              <p className="form-section-description">
                Select a student to add them as your mentee. You'll be able to provide academic guidance and track their progress.
              </p>
              <form onSubmit={onAssignMentee} className="teacher-form">
                <div className="form-group">
                  <label>Student to Mentor <span className="required">*</span></label>
                  <select
                    name="studentId"
                    value={menteeForm.studentId}
                    onChange={onMenteeFormChange}
                    className="form-select"
                    required
                  >
                    {studentOptions}
                  </select>
                </div>
                <button type="submit" className="btn-submit">
                  <i className="fas fa-user-check"></i>
                  Assign as Mentee
                </button>
              </form>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default ManageGradesAttendancePage;

