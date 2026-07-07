const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    property: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Property",
      required: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Owner",
      required: true,
    },
    guestName: { type: String, required: [true, "Guest name is required"], trim: true },
    guestEmail: { type: String, required: [true, "Guest email is required"], trim: true, lowercase: true },
    guestPhone: { type: String, trim: true },

    checkIn: { type: Date, required: true },
    checkOut: { type: Date, required: true },
    numberOfGuests: { type: Number, required: true, min: 1 },
    numberOfNights: { type: Number, required: true, min: 1 },

    // ---- Money fields. Everything below is derived and stored at booking time
    // so historical bookings never change even if commission rules are updated later.
    pricePerNight: { type: Number, required: true },
    bookingAmount: { type: Number, required: true }, // pricePerNight * nights
    commissionRate: { type: Number, required: true }, // 0.30 or 0.25 at time of booking
    platformCommission: { type: Number, required: true },
    ownerEarning: { type: Number, required: true },

    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "completed"],
      default: "confirmed",
    },

    settlement: {
      status: {
        type: String,
        enum: ["pending", "settled"],
        default: "pending",
      },
      settledAt: Date,
    },
  },
  { timestamps: true }
);

bookingSchema.index({ property: 1, checkIn: 1, checkOut: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ "settlement.status": 1 });

module.exports = mongoose.model("Booking", bookingSchema);
