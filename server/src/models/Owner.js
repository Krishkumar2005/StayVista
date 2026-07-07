const mongoose = require("mongoose");

// Kept intentionally lightweight - just enough to attribute properties/earnings
// to someone and track how much we owe them. A real system would link this to
// a full user/auth table, but that's out of scope for this assignment.
const ownerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    bankDetails: {
      accountHolder: String,
      accountNumber: String,
      ifsc: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Owner", ownerSchema);
