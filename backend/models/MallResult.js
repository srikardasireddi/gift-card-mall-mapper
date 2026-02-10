const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema({
  brandName: String,
  productId: String,
  storeName: String
});

const MallResultSchema = new mongoose.Schema({
  mallName: String,
  city: String,
  state: String,
  products: [ProductSchema]
});

module.exports = mongoose.model("MallResult", MallResultSchema);
