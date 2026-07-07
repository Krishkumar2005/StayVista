import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Loader from "../components/Loader.jsx";
import ErrorState from "../components/ErrorState.jsx";

function BookingConfirmation() {
  const { bookingId } = useParams();
  const [booking, setBooking] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    api
      .get(`/bookings/${bookingId}`)
      .then((res) => {
        setBooking(res.data.data);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  }, [bookingId]);

  if (status === "loading") return <div className="max-w-container mx-auto px-6 pt-12"><Loader label="Fetching your booking..." /></div>;
  if (status === "error" || !booking) return <div className="max-w-container mx-auto px-6 pt-12"><ErrorState message="Couldn't find that booking." /></div>;

  return (
    <div className="max-w-container mx-auto px-6 pt-14 pb-20 flex justify-center">
      <div className="max-w-[560px] w-full bg-white border border-line rounded-lg p-10 text-center">
        <span className="inline-block bg-success text-white px-3 py-1 rounded-full text-xs font-semibold mb-4">
          Booking confirmed
        </span>
        <h1>You're all set, {booking.guestName.split(" ")[0]}!</h1>
        <p>A confirmation has been recorded for <strong>{booking.property?.name}</strong>.</p>

        <div className="grid grid-cols-2 gap-4.5 text-left my-7 mb-8">
          <div className="flex flex-col gap-1">
            <span className="text-xs uppercase tracking-wide text-gold-500 font-semibold">Check-in</span>
            <span>{new Date(booking.checkIn).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs uppercase tracking-wide text-gold-500 font-semibold">Check-out</span>
            <span>{new Date(booking.checkOut).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs uppercase tracking-wide text-gold-500 font-semibold">Guests</span>
            <span>{booking.numberOfGuests}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs uppercase tracking-wide text-gold-500 font-semibold">Nights</span>
            <span>{booking.numberOfNights}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs uppercase tracking-wide text-gold-500 font-semibold">Total amount</span>
            <span className="numeric">₹{booking.bookingAmount.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-xs uppercase tracking-wide text-gold-500 font-semibold">Booking ID</span>
            <span className="numeric text-xs break-all">{booking._id}</span>
          </div>
        </div>

        <Link to="/properties" className="btn btn-primary">Browse more stays</Link>
      </div>
    </div>
  );
}

export default BookingConfirmation;
