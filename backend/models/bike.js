import mongoose from "mongoose"

const colorSchema = new mongoose.Schema({
  name: String,
  hex: String
})

const bikeSchema = new mongoose.Schema({
  name: String,
  price: Number,
  category: String,
  type: String, 
  image: [String],
  description: String,
  engine: String,
  horsepower: String,
  launchDate: String,
  piecesInTheWorld: Number,
  isLimited: Boolean
}, { timestamps: true })

export default mongoose.model("Bike", bikeSchema)