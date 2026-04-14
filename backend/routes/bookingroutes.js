import express from "express";
import Booking from "../models/booking.js";
import User from "../models/user.js";
import Bike from "../models/bike.js";

const router = express.Router();

// Place a new booking/order
router.post("/place", async (req, res) => {
  try {
    const {
      userId,
      bikeId,
      bike,
      bookingDate,
      bookingTime,
      totalDays,
      totalAmount,
      pickupLocation,
      dropoffLocation,
      notes,
      status,
      userAddress
    } = req.body;

    if (!userId || !bookingDate || totalDays == null || totalDays < 1 || totalAmount == null || !pickupLocation || !dropoffLocation) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields"
      });
    }

    const user = await User.findById(userId).select("name email phone address1");
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    let bikeSnapshot = bike;
    let bikeRefId = bikeId;
    if (bikeId && !bikeSnapshot) {
      const bikeDoc = await Bike.findById(bikeId).select("name price category engine horsepower image description");
      if (!bikeDoc) {
        return res.status(404).json({
          success: false,
          message: "Bike not found"
        });
      }
      bikeSnapshot = {
        name: bikeDoc.name,
        price: bikeDoc.price,
        category: bikeDoc.category,
        engine: bikeDoc.engine,
        horsepower: bikeDoc.horsepower,
        image: bikeDoc.image,
        description: bikeDoc.description
      };
      bikeRefId = bikeDoc._id;
    }

    if (!bikeSnapshot) {
      return res.status(400).json({
        success: false,
        message: "Bike information is required"
      });
    }

    const startDate = bookingDate;
    const endDate = new Date(bookingDate);
    endDate.setDate(endDate.getDate() + (Number(totalDays) - 1));

    const booking = new Booking({
      userId,
      bikeId: bikeRefId,
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: userAddress || user.address1
      },
      bike: {
        name: bikeSnapshot.name,
        price: bikeSnapshot.price,
        category: bikeSnapshot.category,
        engine: bikeSnapshot.engine,
        horsepower: bikeSnapshot.horsepower,
        image: bikeSnapshot.image || [],
        description: bikeSnapshot.description || ""
      },
      bookingDate: bookingDate || new Date(),
      startDate,
      endDate,
      totalDays,
      totalAmount,
      pickupLocation,
      dropoffLocation,
      notes,
      status: status || "pending"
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

    const bookings = await Booking.find({ userId }).sort({ createdAt: -1 });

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
    const bookings = await Booking.find().sort({ createdAt: -1 });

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

    const booking = await Booking.findById(id);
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
    const { status } = req.body;

    const updateData = {};
    if (status) updateData.status = status;

    const booking = await Booking.findByIdAndUpdate(id, updateData, { new: true });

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
