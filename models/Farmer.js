
const mongoose = require("mongoose");

const farmerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    village: {
      type: String,
      required: true,
      trim: true
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ["farmer", "admin"],
      default: "farmer"
    },
    isVerified: {
      type: Boolean,
      default: false
    },

    // Registration OTP
    otpHash: String,
    otpExpiresAt: Date,

    // Separate password-reset OTP
    resetOtpHash: String,
    resetOtpExpiresAt: Date
  },
  { timestamps: true }
);

module.exports = mongoose.model("Farmer", farmerSchema);
