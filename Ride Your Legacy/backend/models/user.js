import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  phone: String,
  address1: String,
  address2: String
});

export default mongoose.model("User", userSchema);