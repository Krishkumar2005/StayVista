const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Property = require("../models/Property");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { calculateBookingSplit } = require("../services/commissionService");

// Small helper - checks the dates make sense before we even touch the DB.
const validateDates = (checkIn, checkOut) => {
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (Number.isNaN(inDate.getTime()) || Number.isNaN(outDate.getTime())) {
    throw new ApiError(400, "Invalid check-in or check-out date");
  }
  if (inDate < today) {
    throw new ApiError(400, "Check-in date cannot be in the past");
  }
  if (outDate <= inDate) {
    throw new ApiError(400, "Check-out date must be after check-in date");
  }

  const nights = Math.round((outDate - inDate) / (1000 * 60 * 60 * 24));
  return { inDate, outDate, nights };
};

// POST /api/bookings/quote
// Lets the frontend show "here's what this will cost" before the guest
// actually commits - no booking is created here, just a calculation.
const getBookingQuote = asyncHandler(async (req, res) => {
  const { propertyId, checkIn, checkOut } = req.body;

  const property = await Property.findById(propertyId);
  if (!property || !property.isActive) {
    throw new ApiError(404, "Property not found or no longer available");
  }

  const { nights } = validateDates(checkIn, checkOut);
  const split = calculateBookingSplit(property.pricePerNight, nights);

  res.status(200).json(
    new ApiResponse(200, {
      pricePerNight: property.pricePerNight,
      numberOfNights: nights,
      ...split,
    })
  );
});

// POST /api/bookings
const createBooking = asyncHandler(async (req, res) => {
  const {
    propertyId,
    guestName,
    guestEmail,
    guestPhone,
    checkIn,
    checkOut,
    numberOfGuests,
  } = req.body;

  if (!propertyId || !guestName || !guestEmail || !checkIn || !checkOut || !numberOfGuests) {
    throw new ApiError(400, "Missing required booking details");
  }

  const property = await Property.findById(propertyId);
  if (!property || !property.isActive) {
    throw new ApiError(404, "Property not found or no longer available");
  }

  if (Number(numberOfGuests) > property.maxGuests) {
    throw new ApiError(400, `This property only accommodates up to ${property.maxGuests} guests`);
  }

  const { inDate, outDate, nights } = validateDates(checkIn, checkOut);

  // Prevent overlapping bookings on the same property.
  // Overlap condition: existing.checkIn < newCheckOut AND existing.checkOut > newCheckIn
  const clashingBooking = await Booking.findOne({
    property: propertyId,
    status: { $in: ["pending", "confirmed"] },
    checkIn: { $lt: outDate },
    checkOut: { $gt: inDate },
  });

  if (clashingBooking) {
    throw new ApiError(409, "This property is already booked for the selected dates");
  }

  const { bookingAmount, commissionRate, platformCommission, ownerEarning } =
    calculateBookingSplit(property.pricePerNight, nights);

  const booking = await Booking.create({
    property: property._id,
    owner: property.owner,
    guestName,
    guestEmail,
    guestPhone,
    checkIn: inDate,
    checkOut: outDate,
    numberOfGuests,
    numberOfNights: nights,
    pricePerNight: property.pricePerNight,
    bookingAmount,
    commissionRate,
    platformCommission,
    ownerEarning,
    status: "confirmed",
  });

  const populated = await booking.populate([
    { path: "property", select: "name location images" },
    { path: "owner", select: "name email" },
  ]);

  res.status(201).json(new ApiResponse(201, populated, "Booking confirmed"));
});

// GET /api/bookings  (used by the dashboard's bookings table)
const getBookings = asyncHandler(async (req, res) => {
  const { status, settlementStatus, page = 1, limit = 10 } = req.query;

  const query = {};
  if (status) query.status = status;
  if (settlementStatus) query["settlement.status"] = settlementStatus;

  const pageNum = Math.max(Number(page), 1);
  const limitNum = Math.min(Math.max(Number(limit), 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const [bookings, totalCount] = await Promise.all([
    Booking.find(query)
      .populate("property", "name location images")
      .populate("owner", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum),
    Booking.countDocuments(query),
  ]);

  res.status(200).json(
    new ApiResponse(200, {
      bookings,
      pagination: {
        currentPage: pageNum,
        totalPages: Math.ceil(totalCount / limitNum) || 1,
        totalResults: totalCount,
      },
    })
  );
});

// GET /api/bookings/:id
const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate("property", "name location images pricePerNight")
    .populate("owner", "name email");

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  res.status(200).json(new ApiResponse(200, booking));
});

// PATCH /api/bookings/:id/status
const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowedStatuses = ["pending", "confirmed", "cancelled", "completed"];

  if (!allowedStatuses.includes(status)) {
    throw new ApiError(400, `Status must be one of: ${allowedStatuses.join(", ")}`);
  }

  const booking = await Booking.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  res.status(200).json(new ApiResponse(200, booking, "Booking status updated"));
});

// PATCH /api/bookings/:id/settle
// Marks a booking's owner payout as settled - separate from booking status
// on purpose, since a booking can be "completed" for days before the owner
// actually gets paid out.
const settleBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }
  if (booking.settlement.status === "settled") {
    throw new ApiError(400, "This booking has already been settled");
  }

  booking.settlement.status = "settled";
  booking.settlement.settledAt = new Date();
  await booking.save();

  res.status(200).json(new ApiResponse(200, booking, "Owner payout marked as settled"));
});

module.exports = {
  getBookingQuote,
  createBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  settleBooking,
};
