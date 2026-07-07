import api from "./axios";

export const getBookingQuote = (payload) =>
  api.post("/bookings/quote", payload).then((r) => r.data.data);

export const createBooking = (payload) => api.post("/bookings", payload).then((r) => r.data.data);

export const fetchBookings = (params) => api.get("/bookings", { params }).then((r) => r.data.data);

export const updateBookingStatus = (id, status) =>
  api.patch(`/bookings/${id}/status`, { status }).then((r) => r.data.data);

export const settleBooking = (id) => api.patch(`/bookings/${id}/settle`).then((r) => r.data.data);
