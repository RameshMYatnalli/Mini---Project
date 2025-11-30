// middleware/auth.js
import jwt from "jsonwebtoken";

// 1. Main authentication middleware
export const auth = (req, res, next) => {
  const token = req.header("x-auth-token");
  if (!token) {
    return res.status(401).json({ msg: "No token, authorization denied" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: "Token is not valid" });
  }
};

// 2. Admin middleware
export const adminAuth = (req, res, next) => {
  auth(req, res, () => {
    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({ msg: "Access denied. Admin role required." });
    }
    next();
  });
};

// 3. Teacher middleware
export const teacherAuth = (req, res, next) => {
  auth(req, res, () => {
    if (req.user.role !== "teacher") {
      return res
        .status(403)
        .json({ msg: "Access denied. Teacher role required." });
    }
    next();
  });
};

// 4. Student middleware
export const studentAuth = (req, res, next) => {
  auth(req, res, () => {
    if (req.user.role !== "student") {
      return res
        .status(403)
        .json({ msg: "Access denied. Student role required." });
    }
    next();
  });
};
