const statCards = [
  { key: "totalBookings", label: "Total bookings", format: "count" },
  { key: "totalRevenue", label: "Total revenue", format: "currency" },
  { key: "platformEarnings", label: "Platform earnings", format: "currency" },
  { key: "ownerEarnings", label: "Owner earnings", format: "currency" },
];

const formatValue = (value, format) => {
  if (format === "currency") return `₹${Number(value || 0).toLocaleString("en-IN")}`;
  return Number(value || 0).toLocaleString("en-IN");
};

function DashboardStats({ stats }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4.5 mb-12">
      {statCards.map((card) => (
        <div className="bg-white border border-line rounded-lg p-5 m-2 flex flex-col gap-1.5" key={card.key}>
          <span className="text-xs text-ink-600 font-semibold">{card.label}</span>
          <span className="text-2xl font-bold text-pine-900 numeric">{formatValue(stats[card.key], card.format)}</span>
        </div>
      ))}
      <div className="bg-[#fdf6ec] border border-gold-500 rounded-lg p-5 m-2 flex flex-col gap-1.5">
        <span className="text-xs text-ink-600 font-semibold">Pending settlements</span>
        <span className="text-2xl font-bold text-pine-900 numeric">
          ₹{Number(stats.pendingSettlements?.amount || 0).toLocaleString("en-IN")}
        </span>
        <span className="text-xs text-ink-600">{stats.pendingSettlements?.count || 0} booking(s) awaiting payout</span>
      </div>
    </div>
  );
}

export default DashboardStats;
