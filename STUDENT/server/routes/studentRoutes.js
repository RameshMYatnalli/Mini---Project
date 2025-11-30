// routes/studentRoutes.js
import express from "express";
import { studentAuth } from "../middleware/auth.js";
import StudentProfile from "../models/StudentProfile.js";
import Mark from "../models/Mark.js";
import Attendance from "../models/Attendance.js";

const router = express.Router();

// @route   GET /api/student/my-dashboard
router.get("/my-dashboard", studentAuth, async (req, res) => {
  try {
    const studentId = req.user.id;

    const profile = await StudentProfile.findOne({ user: studentId }).populate(
      "mentor",
      "email"
    );
    const marks = await Mark.find({ student: studentId }).populate(
      "teacher",
      "email"
    );
    const attendance = await Attendance.find({ student: studentId });

    if (!profile) {
      return res.status(404).json({ msg: "Student profile not found." });
    }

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

// @route   PUT /api/student/update-personal-details
router.put("/update-personal-details", studentAuth, async (req, res) => {
  const { fullName, phone, address } = req.body;

  try {
    const profile = await StudentProfile.findOne({ user: req.user.id });
    if (!profile) {
      return res.status(404).json({ msg: "Student profile not found." });
    }

    profile.personalDetails.fullName =
      fullName || profile.personalDetails.fullName;
    profile.personalDetails.phone = phone || profile.personalDetails.phone;
    profile.personalDetails.address =
      address || profile.personalDetails.address;

    await profile.save();
    res.json(profile);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

export default router;
