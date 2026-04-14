import express from "express";
import mongoose from "mongoose";
import crypto from "crypto";
import nodemailer from "nodemailer";
import User from "../models/user.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = express.Router();

// Middleware to authenticate JWT token
export const authenticateToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1]; // Bearer token

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }

    req.user = user; // Attach user to request
    next();
  } catch (error) {
    console.error("Error authenticating token:", error);
    res.status(401).json({
      success: false,
      message: "Invalid token"
    });
  }
};

const smtpConfigured = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
let transporter = smtpConfigured
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    })
  : null;
let testAccount = null;

const getTransporter = async () => {
  if (transporter) return transporter;
  if (smtpConfigured) return transporter;

  if (!testAccount) {
    testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
  }

  return transporter;
};

// Register a new user
router.post("/register", async (req, res) => {
  try {
    const { name, phone, address1, role } = req.body;
    const email = req.body?.email?.toString().trim();
    const password = req.body?.password?.toString();

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    // Normalize email to lowercase
    const normalizedEmail = email.toLowerCase();

    // Check if user already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email"
      });
    }

    // Hash the password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const user = new User({
      name,
      email: normalizedEmail,
      password: hashedPassword,
      phone,
      address1,
      role: role || "user"
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Error registering user:", error);
    res.status(500).json({
      success: false,
      message: "Failed to register user",
      error: error.message
    });
  }
});

// Login user
router.post("/login", async (req, res) => {
  try {
    const rawCredential = req.body?.email ?? req.body?.id ?? req.body?.username;
    const password = req.body?.password?.toString();
    const credential = rawCredential?.toString().trim();

    console.log("Login request:", {
      credential: credential || null,
      body: req.body,
      contentType: req.get("Content-Type"),
    });

    if (!credential || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    // Normalize credential to lowercase for email lookup
    const normalizedEmail = credential.toLowerCase();

    // Find user by email, by MongoDB ID, or by name
    let user = await User.findOne({ email: normalizedEmail });
    if (!user && mongoose.Types.ObjectId.isValid(credential)) {
      user = await User.findById(credential);
    }
    if (!user) {
      user = await User.findOne({ name: credential });
    }
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    // Check password using bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials"
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Error logging in user:", error);
    res.status(500).json({
      success: false,
      message: "Failed to login",
      error: error.message
    });
  }
});

// Get user profile
router.get("/profile/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is accessing their own profile or is admin
    if (req.user._id.toString() !== id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const user = await User.findById(id).select("-password");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user profile",
      error: error.message
    });
  }
});

// Update user profile
router.put("/profile/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is updating their own profile or is admin
    if (req.user._id.toString() !== id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const updateData = req.body;

    // Remove password from update data if present (should be handled separately)
    delete updateData.password;

    const user = await User.findByIdAndUpdate(id, updateData, { new: true }).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      message: "Profile updated successfully",
      user
    });
  } catch (error) {
    console.error("Error updating user profile:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update profile",
      error: error.message
    });
  }
});

// Start password reset flow
router.post("/forgot-password", async (req, res) => {
  try {
    const email = req.body?.email?.toString().trim().toLowerCase();
    if (!email) {
      return res.status(400).json({
        success: false,
        message: "Email is required"
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      // Always return success to prevent email enumeration
      return res.json({
        success: true,
        message: "If a user with that email exists, a reset link has been sent."
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetToken = resetToken;
    user.resetTokenExpiry = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save();

    const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
    const resetUrl = `${frontendUrl}/reset-password/${resetToken}`;

    const mailOptions = {
      from: process.env.SENDER_EMAIL || process.env.SMTP_USER || "no-reply@rideyourlegacy.com",
      to: user.email,
      subject: "Ride Your Legacy Password Reset",
      html: `<p>Hello ${user.name || 'User'},</p>
        <p>You requested a password reset. Click the link below to set a new password:</p>
        <p><a href="${resetUrl}">${resetUrl}</a></p>
        <p>If you did not request this, please ignore this email.</p>`
    };

    const mailTransporter = await getTransporter();
    const info = await mailTransporter.sendMail(mailOptions);

    if (!smtpConfigured) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      console.warn("SMTP is not configured. Reset URL:", resetUrl);
      console.warn("Ethereal preview URL:", previewUrl);
    }

    res.json({
      success: true,
      message: "If a user with that email exists, a reset link has been sent."
    });
  } catch (error) {
    console.error("Error sending password reset email:", error);
    res.status(500).json({
      success: false,
      message: "Failed to process password reset request",
      error: error.message
    });
  }
});

router.post("/reset-password/:token", async (req, res) => {
  try {
    const { token } = req.params;
    const { newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Reset token and new password are required"
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters long"
      });
    }

    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Reset token is invalid or has expired"
      });
    }

    const saltRounds = 10;
    user.password = await bcrypt.hash(newPassword, saltRounds);
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({
      success: true,
      message: "Password has been reset successfully"
    });
  } catch (error) {
    console.error("Error resetting password:", error);
    res.status(500).json({
      success: false,
      message: "Failed to reset password",
      error: error.message
    });
  }
});

// Change user password
router.post("/change-password/:id", authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if user is changing their own password or is admin
    if (req.user._id.toString() !== id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      });
    }

    const { currentPassword, newPassword } = req.body;

    // Validate input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current password and new password are required"
      });
    }

    // Find user by ID
    const user = await User.findById(id);
    console.log("User found:", user ? user.email : "NOT FOUND");
    console.log("User ID:", id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    console.log("Password in DB:", user.password);
    console.log("Current password from request:", currentPassword);

    // Verify current password
    // Handle both bcrypt hashed and plain text passwords
    let isPasswordValid = false;
    
    if (user.password.startsWith("$2a$") || user.password.startsWith("$2b$")) {
      // Password is bcrypt hashed
      isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    } else {
      // Password is plain text (from before bcrypt migration)
      isPasswordValid = (currentPassword === user.password);
    }
    
    console.log("Password valid:", isPasswordValid);
    
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    // Hash new password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    user.password = hashedPassword;
    await user.save();

    res.json({
      success: true,
      message: "Password changed successfully"
    });
  } catch (error) {
    console.error("Error changing password:", error);
    res.status(500).json({
      success: false,
      message: "Failed to change password",
      error: error.message
    });
  }
});

// Get total count of users
router.get("/count/total", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    
    res.json({
      success: true,
      totalUsers
    });
  } catch (error) {
    console.error("Error fetching user count:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch user count",
      error: error.message
    });
  }
});

// Verify JWT token and get user info
router.get("/verify", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1]; // Bearer token

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Error verifying token:", error);
    res.status(401).json({
      success: false,
      message: "Invalid token"
    });
  }
});

// Get current user info (alias for verify)
router.get("/me", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1]; // Bearer token

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "No token provided"
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Error getting current user:", error);
    res.status(401).json({
      success: false,
      message: "Invalid token"
    });
  }
});

export default router;
