const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Property name is required"],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    images: {
      type: [String], // storing URLs, not the actual files - keeps this simple
      validate: {
        validator: (arr) => arr.length > 0,
        message: "At least one image is required",
      },
    },
    location: {
      city: { type: String, required: true, trim: true },
      state: { type: String, trim: true },
      country: { type: String, trim: true, default: "India" },
      address: { type: String, trim: true },
      coordinates: {
        lat: Number,
        lng: Number,
      },
    },
    pricePerNight: {
      type: Number,
      required: [true, "Price per night is required"],
      min: [0, "Price cannot be negative"],
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    amenities: {
      type: [String],
      default: [],
    },
    propertyType: {
      type: String,
      enum: ["apartment", "villa", "house", "cottage", "resort", "farmhouse"],
      default: "apartment",
    },
    maxGuests: {
      type: Number,
      required: true,
      min: 1,
    },
    bedrooms: { type: Number, default: 1 },
    bathrooms: { type: Number, default: 1 },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Owner",
      required: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true, // soft "delete" flag, so listings can be paused without losing history
    },
  },
  { timestamps: true }
);

// // Text index for the search bar (name, city, description all searchable together)
// propertySchema.index({ name: "text", "location.city": "text", description: "text" });
// Helps the common "filter by city + sort by price" queries
propertySchema.index({ "location.city": 1, pricePerNight: 1 });

module.exports = mongoose.model("Property", propertySchema);
