// routes/teacherRoutes.js
import express from "express";
import { teacherAuth } from "../middleware/auth.js";
import Mark from "../models/Mark.js";
import Attendance from "../models/Attendance.js";
import StudentProfile from "../models/StudentProfile.js";
import User from "../models/User.js";

const router = express.Router();

// @route   GET /api/teacher/students
// @desc    Get all students for dropdowns
router.get("/students", teacherAuth, async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select("email _id");
    res.json(students);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   POST /api/teacher/add-mark
router.post("/add-mark", teacherAuth, async (req, res) => {
  const { studentId, subject, score } = req.body;
  const teacherId = req.user.id;

  try {
    const newMark = new Mark({
      student: studentId,
      teacher: teacherId,
      subject,
      score,
    });
    await newMark.save();
    res.status(201).json(newMark);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   POST /api/teacher/add-attendance
router.post("/add-attendance", teacherAuth, async (req, res) => {
  const { studentId, date, status } = req.body;
  const teacherId = req.user.id;

  try {
    const newAttendance = new Attendance({
      student: studentId,
      enteredBy: teacherId,
      date,
      status,
    });
    await newAttendance.save();
    res.status(201).json(newAttendance);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   PUT /api/teacher/assign-mentee/:studentId
router.put("/assign-mentee/:studentId", teacherAuth, async (req, res) => {
  const { studentId } = req.params;
  const teacherId = req.user.id;

  try {
    const profile = await StudentProfile.findOne({ user: studentId });
    if (!profile) {
      return res.status(404).json({ msg: "Student profile not found." });
    }

    if (profile.mentor && profile.mentor.toString() !== teacherId) {
      return res
        .status(400)
        .json({ msg: "Student is already assigned to another mentor." });
    }

    profile.mentor = teacherId;
    await profile.save();
    res.json({ msg: "Student assigned as mentee.", profile });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   GET /api/teacher/mentees
// @desc    Get all students assigned as mentees to this teacher
router.get("/mentees", teacherAuth, async (req, res) => {
  const teacherId = req.user.id;

  try {
    // Find all student profiles where this teacher is the mentor
    const mentees = await StudentProfile.find({ mentor: teacherId })
      .populate("user", "email")
      .select("user academicDetails personalDetails");
    
    // Format the response - handle cases where user might be null or not populated
    const formattedMentees = [];
    
    for (const profile of mentees) {
      if (profile.user) {
        // If user is populated (object)
        if (profile.user._id) {
          formattedMentees.push({
            _id: profile.user._id.toString(),
            email: profile.user.email || 'N/A',
            studentId: profile.academicDetails?.studentId || 'N/A',
            fullName: profile.personalDetails?.fullName || (profile.user.email ? profile.user.email.split('@')[0] : 'Student'),
          });
        }
      } else if (profile.user) {
        // If user is just an ObjectId, fetch it separately
        try {
          const user = await User.findById(profile.user);
          if (user) {
            formattedMentees.push({
              _id: user._id.toString(),
              email: user.email || 'N/A',
              studentId: profile.academicDetails?.studentId || 'N/A',
              fullName: profile.personalDetails?.fullName || (user.email ? user.email.split('@')[0] : 'Student'),
            });
          }
        } catch (userErr) {
          console.error("Error fetching user:", userErr);
        }
      }
    }
    
    // Return empty array if no mentees (this is valid)
    res.json(formattedMentees);
  } catch (err) {
    console.error("Error fetching mentees:", err);
    // Return empty array on error instead of error status (graceful degradation)
    // This way the UI can still show "no mentees" message
    res.json([]);
  }
});

// @route   GET /api/teacher/mentee/:menteeId
// @desc    Get detailed information about a specific mentee
router.get("/mentee/:menteeId", teacherAuth, async (req, res) => {
  const { menteeId } = req.params;
  const teacherId = req.user.id;

  try {
    // Verify the student is actually a mentee of this teacher
    const profile = await StudentProfile.findOne({ user: menteeId, mentor: teacherId })
      .populate("mentor", "email")
      .populate("user", "email");
    
    if (!profile) {
      return res.status(404).json({ msg: "Mentee not found or not assigned to you." });
    }

    const marks = await Mark.find({ student: menteeId }).populate("teacher", "email");
    const attendance = await Attendance.find({ student: menteeId });

    res.json({
      profile,
      marks,
      attendance,
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

export default router;
