import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  phone: String,
  address1: String,
  resetToken: String,
  resetTokenExpiry: Date
});

export default mongoose.model("User", userSchema);