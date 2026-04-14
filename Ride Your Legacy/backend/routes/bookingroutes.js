import express from "express";
import Booking from "../models/booking.js";

const router = express.Router();

// Place a new booking/order
router.post("/place", async (req, res) => {
  try {
    const {
      userId,
      bikeId,
      bookingDate,
      startDate,
      endDate,
      totalDays,
      totalAmount,
      pickupLocation,
      dropoffLocation,
      notes
    } = req.body;

    // Validate required fields
    if (!userId || !bikeId || !startDate || !endDate || !totalDays || !totalAmount || !pickupLocation || !dropoffLocation) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }

    // Create new booking
    const booking = new Booking({
      user: userId,
      bike: bikeId,
      bookingDate: bookingDate || new Date(),
      startDate,
      endDate,
      totalDays,
      totalAmount,
      pickupLocation,
      dropoffLocation,
      notes
    });

    await booking.save();

    res.status(201).json({
      success: true,
      message: "Booking placed successfully",
      booking
    });
  } catch (error) {
    console.error("Error placing booking:", error);
    res.status(500).json({
      success: false,
      message: "Failed to place booking",
      error: error.message
    });
  }
});

// Get all bookings for a user
router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const bookings = await Booking.find({ user: userId })
      .populate('user', 'name email phone')
      .populate('bike', 'name price image category')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      bookings
    });
  } catch (error) {
    console.error("Error fetching user bookings:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch bookings",
      error: error.message
    });
  }
});

// Get all bookings (admin)
router.get("/", async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email phone address1 address2')
      .populate('bike', 'name price image category')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      bookings
    });
  } catch (error) {
    console.error("Error fetching all bookings:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch bookings",
      error: error.message
    });
  }
});

// Get a specific booking by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id)
      .populate('user', 'name email phone address1 address2')
      .populate('bike', 'name price image category description');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    res.json({
      success: true,
      booking
    });
  } catch (error) {
    console.error("Error fetching booking:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch booking",
      error: error.message
    });
  }
});

// Update booking status (admin)
router.put("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus } = req.body;

    const updateData = {};
    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;

    const booking = await Booking.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate('user', 'name email').populate('bike', 'name');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    res.json({
      success: true,
      message: "Booking status updated successfully",
      booking
    });
  } catch (error) {
    console.error("Error updating booking status:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update booking status",
      error: error.message
    });
  }
});

// Delete a booking (admin)
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findByIdAndDelete(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found"
      });
    }

    res.json({
      success: true,
      message: "Booking deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting booking:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete booking",
      error: error.message
    });
  }
});

export default router;
