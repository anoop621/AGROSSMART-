
const Farmer = require("../models/farmer");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "in-v3.mailjet.com",
  port: Number(process.env.EMAIL_PORT || 587),
  secure: false,
  auth: {
    user: process.env.EMAIL_USER?.trim(),
    pass: process.env.EMAIL_PASS?.trim()
  },
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 20000
});

const hashOTP = (otp) =>
  crypto.createHash("sha256").update(otp).digest("hex");

// ======================================
// REGISTER FARMER
// ======================================

const register = async (req, res) => {
  try {
    const { name, email, phone, village, password } = req.body;

    if (!name || !email || !phone || !village || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill in all registration fields"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    const existingByEmail = await Farmer.findOne({
      email: normalizedEmail
    });

    const existingByPhone = await Farmer.findOne({
      phone: normalizedPhone
    });

    if (
      existingByEmail &&
      existingByPhone &&
      existingByEmail._id.toString() !== existingByPhone._id.toString()
    ) {
      return res.status(409).json({
        success: false,
        message: "Email and phone belong to different accounts"
      });
    }

    const existingFarmer = existingByEmail || existingByPhone;

    if (existingFarmer && existingFarmer.isVerified) {
      return res.status(409).json({
        success: false,
        message: "Account already exists. Please log in."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    let farmer;

    if (existingFarmer) {
      if (
        existingFarmer.email !== normalizedEmail ||
        existingFarmer.phone !== normalizedPhone
      ) {
        return res.status(409).json({
          success: false,
          message: "Please use the same email and phone from your previous registration."
        });
      }

      existingFarmer.name = name.trim();
      existingFarmer.village = village.trim();
      existingFarmer.password = hashedPassword;

      farmer = await existingFarmer.save();
    } else {
      farmer = await Farmer.create({
        name: name.trim(),
        email: normalizedEmail,
        phone: normalizedPhone,
        village: village.trim(),
        password: hashedPassword,
        isVerified: false
      });
    }

    console.log("Farmer registration successful:", farmer.email);

    return res.status(200).json({
      success: true,
      message: "Registration successful. Please verify your email."
    });
  } catch (error) {
    console.error("Registration Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
};

// ======================================
// SEND REGISTRATION OTP
// ======================================

const sendOTP = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email address is required"
      });
    }

    const farmer = await Farmer.findOne({ email });

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Please register first"
      });
    }

    if (farmer.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified"
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    farmer.otpHash = hashOTP(otp);
    farmer.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await farmer.save();

    const mailInfo = await transporter.sendMail({
      from: `"AgroSmart" <${process.env.EMAIL_FROM.trim()}>`,
      to: email,
      subject: "AgroSmart Email Verification OTP",
      text: `Your AgroSmart verification OTP is ${otp}. It expires in 5 minutes. Do not share it.`,
      html: `
        <div style="font-family:Arial;padding:25px;background:#f4f8f1">
          <div style="background:white;padding:25px;border-radius:12px">
            <h2 style="color:#24743c">Welcome to AgroSmart!</h2>
            <p>Your email verification OTP is:</p>
            <h1 style="color:#24743c;letter-spacing:8px">${otp}</h1>
            <p>This OTP expires in 5 minutes.</p>
            <p>Do not share this code with anyone.</p>
            <p>AgroSmart Farmer Advisory Team</p>
          </div>
        </div>
      `
    });

    console.log("Registration OTP email accepted:", mailInfo.accepted);

    return res.status(200).json({
      success: true,
      message: "OTP email submitted. Please check your inbox and spam folder."
    });
  } catch (error) {
    console.error("SEND REGISTRATION OTP ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "OTP email could not be sent. Please try again."
    });
  }
};

// ======================================
// VERIFY REGISTRATION OTP
// ======================================

const verifyOTP = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const otp = String(req.body.otp || "").trim();

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required"
      });
    }

    const farmer = await Farmer.findOne({ email });

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer not found"
      });
    }

    if (farmer.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified"
      });
    }

    if (!farmer.otpHash || !farmer.otpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: "Please request a new OTP"
      });
    }

    if (farmer.otpExpiresAt.getTime() < Date.now()) {
      return res.status(400).json({
        success: false,
        message: "OTP expired. Request a new OTP."
      });
    }

    if (hashOTP(otp) !== farmer.otpHash) {
      return res.status(400).json({
        success: false,
        message: "Incorrect OTP"
      });
    }

    farmer.isVerified = true;
    farmer.otpHash = undefined;
    farmer.otpExpiresAt = undefined;

    await farmer.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully. You can now log in."
    });
  } catch (error) {
    console.error("OTP Verification Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "OTP verification failed"
    });
  }
};

// ======================================
// SEND PASSWORD RESET OTP
// ======================================

const sendPasswordResetOTP = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Please enter your registered email address"
      });
    }

    const farmer = await Farmer.findOne({ email });

    if (!farmer || !farmer.isVerified) {
      return res.status(404).json({
        success: false,
        message: "No verified account was found with this email"
      });
    }

    if (
      !process.env.EMAIL_USER ||
      !process.env.EMAIL_PASS ||
      !process.env.EMAIL_FROM
    ) {
      throw new Error("Email configuration is incomplete");
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    farmer.resetOtpHash = hashOTP(otp);
    farmer.resetOtpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await farmer.save();

    const mailInfo = await transporter.sendMail({
      from: `"AgroSmart" <${process.env.EMAIL_FROM.trim()}>`,
      to: email,
      subject: "AgroSmart Password Reset OTP",
      text: `Your AgroSmart password reset OTP is ${otp}. It expires in 5 minutes. If you did not request this, ignore this email.`,
      html: `
        <div style="font-family:Arial;padding:25px;background:#f4f8f1">
          <div style="background:white;padding:25px;border-radius:12px">
            <h2 style="color:#24743c">AgroSmart Password Reset</h2>
            <p>Use this OTP to reset your password:</p>
            <h1 style="color:#24743c;letter-spacing:8px">${otp}</h1>
            <p>This OTP expires in 5 minutes.</p>
            <p>If you did not request a password reset, ignore this email.</p>
            <p>AgroSmart Farmer Advisory Team</p>
          </div>
        </div>
      `
    });

    console.log("Password reset email accepted:", mailInfo.accepted);

    return res.status(200).json({
      success: true,
      message: "Password reset OTP sent. Please check your email."
    });
  } catch (error) {
    console.error("PASSWORD RESET EMAIL ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not send password reset OTP. Please try again."
    });
  }
};

// ======================================
// RESET PASSWORD USING EMAIL OTP
// ======================================

const resetPassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const otp = String(req.body.otp || "").trim();
    const newPassword = req.body.newPassword;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, OTP and new password are required"
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters"
      });
    }

    const farmer = await Farmer.findOne({ email });

    if (!farmer || !farmer.isVerified) {
      return res.status(404).json({
        success: false,
        message: "Verified farmer account not found"
      });
    }

    if (!farmer.resetOtpHash || !farmer.resetOtpExpiresAt) {
      return res.status(400).json({
        success: false,
        message: "Please request a password reset OTP first"
      });
    }

    if (farmer.resetOtpExpiresAt.getTime() < Date.now()) {
      farmer.resetOtpHash = undefined;
      farmer.resetOtpExpiresAt = undefined;
      await farmer.save();

      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new OTP."
      });
    }

    if (hashOTP(otp) !== farmer.resetOtpHash) {
      return res.status(400).json({
        success: false,
        message: "Incorrect password reset OTP"
      });
    }

    farmer.password = await bcrypt.hash(newPassword, 12);
    farmer.resetOtpHash = undefined;
    farmer.resetOtpExpiresAt = undefined;

    await farmer.save();

    console.log("Password reset successful:", farmer.email);

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in with your new password."
    });
  } catch (error) {
    console.error("PASSWORD RESET ERROR:", error.message);

    return res.status(500).json({
      success: false,
      message: "Password reset failed. Please try again."
    });
  }
};

// ======================================
// FARMER LOGIN
// ======================================

const login = async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Phone number and password are required"
      });
    }

    const farmer = await Farmer.findOne({
      phone: phone.trim()
    });

    if (!farmer) {
      return res.status(401).json({
        success: false,
        message: "Invalid phone number or password"
      });
    }

    const passwordMatch = await bcrypt.compare(password, farmer.password);

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid phone number or password"
      });
    }

    if (!farmer.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in"
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from .env");
    }

    const token = jwt.sign(
      {
        id: farmer._id,
        role: farmer.role
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      farmer: {
        id: farmer._id,
        name: farmer.name,
        email: farmer.email,
        phone: farmer.phone,
        village: farmer.village,
        role: farmer.role
      }
    });
  } catch (error) {
    console.error("Login Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};

module.exports = {
  register,
  login,
  sendOTP,
  verifyOTP,
  sendPasswordResetOTP,
  resetPassword
};
