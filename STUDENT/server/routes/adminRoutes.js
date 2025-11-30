// routes/adminRoutes.js
import express from "express";
import User from "../models/User.js";
import StudentProfile from "../models/StudentProfile.js";
import { adminAuth } from "../middleware/auth.js";
import bcrypt from "bcryptjs";

const router = express.Router();

// @route   GET /api/admin/pending-users
router.get("/pending-users", adminAuth, async (req, res) => {
  try {
    const pendingUsers = await User.find({ role: "pending" }).select(
      "-password"
    );
    res.json(pendingUsers);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   PUT /api/admin/approve-user/:id
router.put("/approve-user/:id", adminAuth, async (req, res) => {
  const { newRole, usn, year } = req.body;
  const userId = req.params.id;

  if (newRole !== "student" && newRole !== "teacher") {
    return res.status(400).json({ msg: "Invalid role specified." });
  }

  try {
    let user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ msg: "User not found." });
    }
    if (user.role !== "pending") {
      return res.status(400).json({ msg: "User is not pending approval." });
    }

    user.role = newRole;
    await user.save();

    // If they are a student, ensure profile exists and set academic details from approval payload
    if (newRole === "student") {
      let profile = await StudentProfile.findOne({ user: user.id });
      if (!profile) {
        profile = new StudentProfile({ user: user.id });
      }
      if (typeof usn === "string") {
        profile.academicDetails.studentId = usn;
      }
      if (typeof year === "number") {
        profile.academicDetails.year = year;
      }
      await profile.save();
    }

    res.json({ msg: `User approved as ${newRole}.` });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   POST /api/admin/create-user
// @desc    Create a student or teacher with a temporary password; for students, optionally set USN and academic details
router.post("/create-user", adminAuth, async (req, res) => {
  try {
    const { email, password, role, uploadedDocument, usn, department, year } = req.body;

    if (!email || !password || !role) {
      return res.status(400).json({ msg: "email, password, and role are required." });
    }

    if (role !== "student" && role !== "teacher") {
      return res.status(400).json({ msg: "Invalid role specified." });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ msg: "User with this email already exists." });
    }

    const user = new User({ email, password, role, uploadedDocument: uploadedDocument || "admin-created" });
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();

    if (role === "student") {
      const profile = new StudentProfile({
        user: user.id,
        academicDetails: {
          studentId: usn || "",
          department: department || "",
          year: typeof year === "number" ? year : 1,
        },
      });
      await profile.save();
    }

    return res.status(201).json({ msg: `User created as ${role}.`, userId: user.id });
  } catch (err) {
    console.error(err.message);
    return res.status(500).send("Server Error");
  }
});

// @route   PUT /api/admin/student/:userId/academic
// @desc    Update student's academic details (department, year, USN)
router.put("/student/:userId/academic", adminAuth, async (req, res) => {
  try {
    const { userId } = req.params;
    const { department, year, usn } = req.body;

    const profile = await StudentProfile.findOne({ user: userId });
    if (!profile) {
      return res.status(404).json({ msg: "Student profile not found." });
    }

    if (typeof department === "string") {
      profile.academicDetails.department = department;
    }
    if (typeof year === "number") {
      profile.academicDetails.year = year;
    }
    if (typeof usn === "string") {
      profile.academicDetails.studentId = usn;
    }

    await profile.save();
    return res.json({ msg: "Academic details updated.", profile });
  } catch (err) {
    console.error(err.message);
    return res.status(500).send("Server Error");
  }
});

export default router;
