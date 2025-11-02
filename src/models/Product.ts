import mongoose, { Schema, models } from "mongoose";

const productSchema = new Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    image: { type: String },
    sku: { type: String, default: "" },
    stock: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 5 },
    isBackorderable: { type: Boolean, default: false },

    // ⭐ New rating fields
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const Product = models.Product || mongoose.model("Product", productSchema);
export default Product;
