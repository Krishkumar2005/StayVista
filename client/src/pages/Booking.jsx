import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchPropertyById } from "../api/properties";
import { getBookingQuote, createBooking } from "../api/bookings";
import Loader from "../components/Loader.jsx";
import ErrorState from "../components/ErrorState.jsx";

const todayISO = () => new Date().toISOString().split("T")[0];

function Booking() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [property, setProperty] = useState(null);
  const [loadStatus, setLoadStatus] = useState("loading");

  const [form, setForm] = useState({
    guestName: "",
    guestEmail: "",
    guestPhone: "",
    checkIn: "",
    checkOut: "",
    numberOfGuests: 1,
  });

  const [quote, setQuote] = useState(null);
  const [quoteError, setQuoteError] = useState("");
  const [quoteLoading, setQuoteLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    fetchPropertyById(id)
      .then((data) => {
        setProperty(data);
        setLoadStatus("success");
      })
      .catch(() => setLoadStatus("error"));
  }, [id]);

  useEffect(() => {
    if (!form.checkIn || !form.checkOut) {
      setQuote(null);
      return;
    }
    setQuoteLoading(true);
    setQuoteError("");
    getBookingQuote({ propertyId: id, checkIn: form.checkIn, checkOut: form.checkOut })
      .then((data) => setQuote(data))
      .catch((err) => {
        setQuote(null);
        setQuoteError(err.message);
      })
      .finally(() => setQuoteLoading(false));
  }, [form.checkIn, form.checkOut, id]);

  const handleField = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (!quote) {
      setSubmitError("Please select valid check-in and check-out dates first.");
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createBooking({ propertyId: id, ...form });
      navigate(`/booking-confirmation/${booking._id}`);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadStatus === "loading") return <div className="max-w-container mx-auto px-6 pt-12"><Loader label="Loading booking page..." /></div>;
  if (loadStatus === "error" || !property) return <div className="max-w-container mx-auto px-6 pt-12"><ErrorState message="Couldn't load this property for booking." /></div>;

  const inputClass = "px-3 py-2.5 border border-line rounded-sm text-[0.95rem] font-normal bg-sand-50";

  return (
    <div className="max-w-container mx-auto px-6 pt-10 pb-18">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Book your stay</span>
          <h1>{property.name}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-8 items-start">
        <form className="flex flex-col gap-4 bg-white border border-line rounded-lg p-7" onSubmit={handleSubmit}>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink-900">
            Full name
            <input required className={inputClass} value={form.guestName} onChange={(e) => handleField("guestName", e.target.value)} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink-900">
            Email
            <input required type="email" className={inputClass} value={form.guestEmail} onChange={(e) => handleField("guestEmail", e.target.value)} />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink-900">
            Phone (optional)
            <input className={inputClass} value={form.guestPhone} onChange={(e) => handleField("guestPhone", e.target.value)} />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink-900">
              Check-in
              <input required type="date" min={todayISO()} className={inputClass} value={form.checkIn} onChange={(e) => handleField("checkIn", e.target.value)} />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink-900">
              Check-out
              <input required type="date" min={form.checkIn || todayISO()} className={inputClass} value={form.checkOut} onChange={(e) => handleField("checkOut", e.target.value)} />
            </label>
          </div>

          <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink-900">
            Number of guests
            <input
              required
              type="number"
              min={1}
              max={property.maxGuests}
              className={inputClass}
              value={form.numberOfGuests}
              onChange={(e) => handleField("numberOfGuests", Number(e.target.value))}
            />
          </label>
          <p className="text-xs text-ink-600 -mt-2 m-0">This property accommodates up to {property.maxGuests} guests.</p>

          {submitError && <p className="text-danger text-sm font-semibold">{submitError}</p>}

          <button className="btn btn-primary" type="submit" disabled={submitting || !quote}>
            {submitting ? "Confirming..." : "Confirm booking"}
          </button>
        </form>

        <aside className="border border-line rounded-lg p-6 bg-white sticky top-24">
          <h3>Price summary</h3>
          {quoteLoading && <p>Calculating total...</p>}
          {quoteError && <p className="text-danger text-sm font-semibold">{quoteError}</p>}
          {!quoteLoading && !quote && !quoteError && (
            <p className="text-xs text-ink-600 m-0">Select your dates to see the total.</p>
          )}
          {quote && (
            <>
              <div className="flex justify-between text-sm text-ink-600 py-2">
                <span>₹{quote.pricePerNight.toLocaleString("en-IN")} × {quote.numberOfNights} night{quote.numberOfNights > 1 ? "s" : ""}</span>
                <span className="numeric">₹{quote.bookingAmount.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between border-t border-line mt-2 pt-2 font-bold text-pine-900 text-base">
                <span>Total amount</span>
                <span className="numeric">₹{quote.bookingAmount.toLocaleString("en-IN")}</span>
              </div>
              <p className="text-xs text-ink-600 mt-3 m-0">
                Includes a {Math.round(quote.commissionRate * 100)}% platform commission (₹{quote.platformCommission.toLocaleString("en-IN")}); the property owner receives ₹{quote.ownerEarning.toLocaleString("en-IN")}.
              </p>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

export default Booking;
