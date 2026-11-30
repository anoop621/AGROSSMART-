
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

// Security
app.use(helmet());

// Frontend connection
app.use(cors({
  origin: "http://localhost:5173"
}));

// Read JSON requests
app.use(express.json());

// Rate limiting
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false
}));

// Root route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    project: "AgroSmart",
    message: "Welcome to AgroSmart API",
    status: "Running"
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Start server after database connects
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log("================================");
      console.log("AgroSmart Backend Started");
      console.log(`Server running on port ${PORT}`);
      console.log(`API: http://localhost:${PORT}`);
      console.log("================================");
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();

