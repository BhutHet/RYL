import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from 'url';

// Import routes
import userRoutes from "./routes/userroutes.js";
import bikeRoutes from "./routes/bikeroutes.js";
import bookingRoutes from "./routes/bookingroutes.js";

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static files from public directory - FIRST middleware
app.use(express.static('public'));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/rideyourlegacy", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log("Connected to MongoDB");
})
.catch((error) => {
  console.error("MongoDB connection error:", error);
});

// Routes
app.use("/api/users", userRoutes);
app.use("/api/bikes", bikeRoutes);
app.use("/api/orders", bookingRoutes);

// Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Server is running" });
});

// Serve images
app.get("/bike1.jpg", (req, res) => {
  res.sendFile(path.join(process.cwd(), 'public', 'bike1.jpg'));
});

app.get("/bike2.jpg", (req, res) => {
  res.sendFile(path.join(process.cwd(), 'public', 'bike2.jpg'));
});

app.get("/bike3.jpg", (req, res) => {
  res.sendFile(path.join(process.cwd(), 'public', 'bike3.jpg'));
});

app.get("/bike-default.jpg", (req, res) => {
  res.sendFile(path.join(process.cwd(), 'public', 'bike-default.jpg'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "development" ? err.message : {}
  });
});

// 404 handler - only for API routes
// Temporarily disabled to test static files
// app.use((req, res, next) => {
//   if (req.path.startsWith('/api/')) {
//     return res.status(404).json({
//       success: false,
//       message: "API route not found"
//     });
//   }
//   next();
// });

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});