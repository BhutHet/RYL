import express from "express";
import Bike from "../models/bike.js";

const router = express.Router();

// Get all bikes
router.get("/", async (req, res) => {
  try {
    const { category, type, limit } = req.query;

    let query = {};
    if (category) query.category = category;
    if (type) query.type = type;

    const bikes = await Bike.find(query)
      .limit(limit ? parseInt(limit) : 0)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      bikes
    });
  } catch (error) {
    console.error("Error fetching bikes:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch bikes",
      error: error.message
    });
  }
});

// Get a specific bike by ID
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const bike = await Bike.findById(id);
    if (!bike) {
      return res.status(404).json({
        success: false,
        message: "Bike not found"
      });
    }

    res.json({
      success: true,
      bike
    });
  } catch (error) {
    console.error("Error fetching bike:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch bike",
      error: error.message
    });
  }
});

// Add a new bike (admin)
router.post("/", async (req, res) => {
  try {
    const bikeData = req.body;

    // Handle image - use uploaded path if available, otherwise use default
    if (req.uploadedImagePath) {
      bikeData.image = [req.uploadedImagePath];
    } else if (!bikeData.image || bikeData.image === '/bike-default.jpg') {
      bikeData.image = ['/bike-default.jpg'];
    } else {
      bikeData.image = Array.isArray(bikeData.image) ? bikeData.image : [bikeData.image];
    }

    // Ensure price is a number
    if (bikeData.price) {
      bikeData.price = parseFloat(bikeData.price);
    }

    // Ensure piecesInTheWorld is a number
    if (bikeData.piecesInTheWorld) {
      bikeData.piecesInTheWorld = parseInt(bikeData.piecesInTheWorld);
    }

    // Ensure isLimited is a boolean
    if (bikeData.isLimited === 'true' || bikeData.isLimited === true) {
      bikeData.isLimited = true;
    } else {
      bikeData.isLimited = false;
    }

    const bike = new Bike(bikeData);
    await bike.save();

    res.status(201).json({
      success: true,
      message: "Bike added successfully",
      bike
    });
  } catch (error) {
    console.error("Error adding bike:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add bike",
      error: error.message
    });
  }
});

// Update a bike (admin)
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const bike = await Bike.findByIdAndUpdate(id, updateData, { new: true });

    if (!bike) {
      return res.status(404).json({
        success: false,
        message: "Bike not found"
      });
    }

    res.json({
      success: true,
      message: "Bike updated successfully",
      bike
    });
  } catch (error) {
    console.error("Error updating bike:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update bike",
      error: error.message
    });
  }
});

// Delete a bike (admin)
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const bike = await Bike.findByIdAndDelete(id);

    if (!bike) {
      return res.status(404).json({
        success: false,
        message: "Bike not found"
      });
    }

    res.json({
      success: true,
      message: "Bike deleted successfully"
    });
  } catch (error) {
    console.error("Error deleting bike:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete bike",
      error: error.message
    });
  }
});

export default router;
