const Booking = require("../models/Booking");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/dashboard/stats
// Everything here is computed live from the bookings collection via aggregation -
// there's no separate "stats" table to keep in sync, so the numbers can never
// go stale. That directly satisfies the "dashboard should always reflect the
// latest data" requirement.
const getDashboardStats = asyncHandler(async (req, res) => {
  const [summary] = await Booking.aggregate([
    {
      $group: {
        _id: null,
        totalBookings: { $sum: 1 },
        totalRevenue: { $sum: "$bookingAmount" },
        platformEarnings: { $sum: "$platformCommission" },
        ownerEarnings: { $sum: "$ownerEarning" },
      },
    },
  ]);

  const pendingSettlementsAgg = await Booking.aggregate([
    { $match: { "settlement.status": "pending", status: { $ne: "cancelled" } } },
    {
      $group: {
        _id: null,
        count: { $sum: 1 },
        amount: { $sum: "$ownerEarning" },
      },
    },
  ]);

  const bookingsByStatus = await Booking.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  // Last 6 months revenue trend - handy for a small chart on the dashboard
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const monthlyTrend = await Booking.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        revenue: { $sum: "$bookingAmount" },
        platformEarnings: { $sum: "$platformCommission" },
        bookings: { $sum: 1 },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  const statusBreakdown = bookingsByStatus.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});

  res.status(200).json(
    new ApiResponse(200, {
      totalBookings: summary?.totalBookings || 0,
      totalRevenue: summary?.totalRevenue || 0,
      platformEarnings: summary?.platformEarnings || 0,
      ownerEarnings: summary?.ownerEarnings || 0,
      pendingSettlements: {
        count: pendingSettlementsAgg[0]?.count || 0,
        amount: pendingSettlementsAgg[0]?.amount || 0,
      },
      bookingsByStatus: statusBreakdown,
      monthlyTrend,
    })
  );
});

module.exports = { getDashboardStats };
