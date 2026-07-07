const express = require("express");
const router = express.Router();
const {
  getBookingQuote,
  createBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  settleBooking,
} = require("../controllers/bookingController");

router.post("/quote", getBookingQuote);
router.get("/", getBookings);
router.post("/", createBooking);
router.get("/:id", getBookingById);
router.patch("/:id/status", updateBookingStatus);
router.patch("/:id/settle", settleBooking);

module.exports = router;
