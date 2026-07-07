import { useEffect, useState, useCallback } from "react";
import { fetchDashboardStats } from "../api/dashboard";
import { fetchBookings, updateBookingStatus, settleBooking } from "../api/bookings";
import DashboardStats from "../components/DashboardStats.jsx";
import Loader from "../components/Loader.jsx";
import ErrorState from "../components/ErrorState.jsx";

const statusOptions = ["pending", "confirmed", "cancelled", "completed"];

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [statsStatus, setStatsStatus] = useState("loading");

  const [bookings, setBookings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [bookingsStatus, setBookingsStatus] = useState("loading");
  const [page, setPage] = useState(1);
  const [filterStatus, setFilterStatus] = useState("");
  const [actionError, setActionError] = useState("");

  const loadStats = useCallback(() => {
    setStatsStatus("loading");
    fetchDashboardStats()
      .then((data) => {
        setStats(data);
        setStatsStatus("success");
      })
      .catch(() => setStatsStatus("error"));
  }, []);

  const loadBookings = useCallback(() => {
    setBookingsStatus("loading");
    const params = { page, limit: 8 };
    if (filterStatus) params.status = filterStatus;

    fetchBookings(params)
      .then((data) => {
        setBookings(data.bookings);
        setPagination(data.pagination);
        setBookingsStatus("success");
      })
      .catch(() => setBookingsStatus("error"));
  }, [page, filterStatus]);

  useEffect(loadStats, [loadStats]);
  useEffect(loadBookings, [loadBookings]);

  const refreshAll = () => {
    loadStats();
    loadBookings();
  };

  const handleStatusChange = async (id, newStatus) => {
    setActionError("");
    try {
      await updateBookingStatus(id, newStatus);
      refreshAll();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const handleSettle = async (id) => {
    setActionError("");
    try {
      await settleBooking(id);
      refreshAll();
    } catch (err) {
      setActionError(err.message);
    }
  };

  return (
    <div className="max-w-container mx-auto px-6 pt-10 pb-20">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Business overview</span>
          <h1>Dashboard</h1>
        </div>
        <button className="btn btn-outline" onClick={refreshAll}>Refresh</button>
      </div>

      {statsStatus === "loading" && <Loader label="Crunching the numbers..." />}
      {statsStatus === "error" && <ErrorState message="Couldn't load dashboard stats." onRetry={loadStats} />}
      {statsStatus === "success" && stats && <DashboardStats stats={stats} />}

      <div className="mt-6">
        <div className="section-heading">
          <h2>Bookings</h2>
          <select
            className="filter-input max-w-[200px]"
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {statusOptions.map((s) => (
              <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>
            ))}
          </select>
        </div>

        {actionError && <p className="text-danger text-sm font-semibold mb-3">{actionError}</p>}

        {bookingsStatus === "loading" && <Loader label="Loading bookings..." />}
        {bookingsStatus === "error" && <ErrorState message="Couldn't load bookings." onRetry={loadBookings} />}

        {bookingsStatus === "success" && bookings.length === 0 && (
          <div className="state-box">No bookings match this filter yet.</div>
        )}

        {bookingsStatus === "success" && bookings.length > 0 && (
          <div className="overflow-x-auto border border-line rounded-lg">
            <table className="w-full border-collapse text-[0.86rem] bg-white">
              <thead>
                <tr>
                  {["Property", "Guest", "Dates", "Amount", "Commission", "Owner share", "Status", "Settlement"].map((h) => (
                    <th key={h} className="text-left bg-sand-100 px-3.5 py-3 text-xs uppercase tracking-wide text-ink-600">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking._id}>
                    <td className="px-3.5 py-3 border-t border-line text-ink-900">{booking.property?.name || "Removed listing"}</td>
                    <td className="px-3.5 py-3 border-t border-line text-ink-900">{booking.guestName}</td>
                    <td className="px-3.5 py-3 border-t border-line text-ink-900">
                      {new Date(booking.checkIn).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                      {" - "}
                      {new Date(booking.checkOut).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
                    </td>
                    <td className="px-3.5 py-3 border-t border-line numeric">₹{booking.bookingAmount.toLocaleString("en-IN")}</td>
                    <td className="px-3.5 py-3 border-t border-line numeric">₹{booking.platformCommission.toLocaleString("en-IN")} ({Math.round(booking.commissionRate * 100)}%)</td>
                    <td className="px-3.5 py-3 border-t border-line numeric">₹{booking.ownerEarning.toLocaleString("en-IN")}</td>
                    <td className="px-3.5 py-3 border-t border-line">
                      <select
                        className="px-2 py-1.5 rounded-sm border border-line bg-sand-50 text-sm capitalize"
                        value={booking.status}
                        onChange={(e) => handleStatusChange(booking._id, e.target.value)}
                      >
                        {statusOptions.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-3.5 py-3 border-t border-line">
                      {booking.settlement.status === "settled" ? (
                        <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-success/10 text-success">
                          Settled
                        </span>
                      ) : (
                        <button className="btn btn-outline btn-small" onClick={() => handleSettle(booking._id)}>
                          Mark settled
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-5 text-sm text-ink-600">
            <button className="btn btn-outline btn-small" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
            <span>Page {pagination.currentPage} of {pagination.totalPages}</span>
            <button className="btn btn-outline btn-small" disabled={page >= pagination.totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
