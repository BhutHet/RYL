import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  bikeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Bike"
  },
  user: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String }
  },
  bike: {
    name: { type: String, required: true },
    price: { type: mongoose.Schema.Types.Mixed, required: true },
    category: { type: String },
    engine: { type: String },
    horsepower: { type: String },
    image: [{ type: String }],
    description: { type: String }
  },
  bookingDate: {
    type: Date,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  totalDays: {
    type: Number,
    required: true
  },
  totalAmount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "cancelled", "completed"],
    default: "pending"
  },
  pickupLocation: {
    type: String,
    required: true
  },
  dropoffLocation: {
    type: String,
    required: true
  },
  notes: {
    type: String
  }
}, { timestamps: true });

export default mongoose.model("Booking", bookingSchema);
