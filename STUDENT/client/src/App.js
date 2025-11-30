// src/App.js
import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// Import components
import LandingPage from "./components/LandingPage";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import LoginPage from "./components/auth/LoginPage";
import SignupPage from "./components/auth/SignupPage";
import StudentDashboard from "./components/panels/StudentDashboard";
import PersonalDetailsPage from "./components/panels/PersonalDetailsPage";
import AcademicRecordsPage from "./components/panels/AcademicRecordsPage";
import AttendanceHistoryPage from "./components/panels/AttendanceHistoryPage";
import TeacherDashboard from "./components/panels/TeacherDashboard";
import ManageGradesAttendancePage from "./components/panels/ManageGradesAttendancePage";
import MentorshipSelectionPage from "./components/panels/MentorshipSelectionPage";
import MenteeDetailsPage from "./components/panels/MenteeDetailsPage";
import AdminDashboard from "./components/panels/AdminDashboard";

const UnauthorizedPage = () => (
  <div>
    <h2>403 - Unauthorized</h2>
    <p>You do not have permission to view this page.</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* --- Public Routes --- */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* --- Protected Student Route --- */}
        <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
          <Route path="/student-dashboard" element={<StudentDashboard />} />
          <Route path="/student/personal-details" element={<PersonalDetailsPage />} />
          <Route path="/student/academic-records" element={<AcademicRecordsPage />} />
          <Route path="/student/attendance-history" element={<AttendanceHistoryPage />} />
        </Route>

        {/* --- Protected Teacher Route --- */}
        <Route element={<ProtectedRoute allowedRoles={["teacher"]} />}>
          <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
          <Route path="/teacher/manage-grades-attendance" element={<ManageGradesAttendancePage />} />
          <Route path="/teacher/mentorship-selection" element={<MentorshipSelectionPage />} />
          <Route path="/teacher/mentee/:menteeId" element={<MenteeDetailsPage />} />
        </Route>

        {/* --- Protected Admin Route --- */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
