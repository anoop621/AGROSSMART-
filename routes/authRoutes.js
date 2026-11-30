
const express = require("express");
const router = express.Router();

const {
  register,
  login,
  sendOTP,
  verifyOTP,
  sendPasswordResetOTP,
  resetPassword
} = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);
router.post("/send-otp", sendOTP);
router.post("/verify-otp", verifyOTP);

// Forgot password routes
router.post("/forgot-password", sendPasswordResetOTP);
router.post("/reset-password", resetPassword);

module.exports = router;
