// models/StudentProfile.js
import mongoose from "mongoose";

const studentProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  personalDetails: {
    fullName: { type: String, default: "" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
  },
  academicDetails: {
    studentId: { type: String, default: "" },
    department: { type: String, default: "" },
    year: { type: Number, default: 1 },
  },
  mentor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
});

const StudentProfile = mongoose.model("StudentProfile", studentProfileSchema);
export default StudentProfile;
