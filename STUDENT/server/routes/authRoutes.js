// routes/authRoutes.js
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import StudentProfile from "../models/StudentProfile.js";

const router = express.Router();

// @route   POST /api/auth/signup
router.post("/signup", async (req, res) => {
  const { email, password, uploadedDocument } = req.body;

  if (!email || !password || !uploadedDocument) {
    return res.status(400).json({ msg: "Please provide all required fields." });
  }

  try {
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ msg: "User already exists." });
    }

    user = new User({
      email,
      password,
      uploadedDocument,
      role: "pending",
    });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    await user.save();

    res.status(201).json({
      msg: "Signup successful! Your account is pending admin approval.",
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   POST /api/auth/login
router.post("/login", async (req, res) => {
  const { identifier, email, password } = req.body;

  try {
    let user = null;

    // Support login via email (existing) or USN (studentId)
    const loginKey = identifier || email;
    if (!loginKey) {
      return res.status(400).json({ msg: "Please provide email or USN and password." });
    }

    // Try as email first
    user = await User.findOne({ email: loginKey });

    // If not found by email, try resolving by student USN stored in StudentProfile.academicDetails.studentId
    if (!user) {
      const profile = await StudentProfile.findOne({ "academicDetails.studentId": loginKey });
      if (profile) {
        user = await User.findById(profile.user);
      }
    }
    if (!user) {
      return res.status(400).json({ msg: "Invalid credentials." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid credentials." });
    }

    if (user.role === "pending") {
      return res.status(401).json({
        msg: "Your account is still pending approval by an admin.",
      });
    }

    const payload = {
      user: {
        id: user.id,
        role: user.role,
      },
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: 3600 },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

export default router;
