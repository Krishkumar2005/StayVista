import { useState } from "react";

const amenityOptions = ["wifi", "pool", "parking", "ac", "breakfast", "kitchen"];
const propertyTypes = ["apartment", "villa", "house", "cottage", "resort", "farmhouse"];

function SearchFilterBar({ filters, onChange, onApply, onReset }) {
  const [localAmenities, setLocalAmenities] = useState(filters.amenities ? filters.amenities.split(",") : []);

  const toggleAmenity = (amenity) => {
    const next = localAmenities.includes(amenity)
      ? localAmenities.filter((a) => a !== amenity)
      : [...localAmenities, amenity];
    setLocalAmenities(next);
    onChange("amenities", next.join(","));
  };

  return (
    <div className="bg-white border border-line rounded-lg p-5 mb-8">
      <div className="flex gap-2.5 flex-wrap mb-3">
        <input
          type="text"
          className="filter-input flex-[3] min-w-[220px]"
          placeholder="Search by property name, city or description..."
          value={filters.search || ""}
          onChange={(e) => onChange("search", e.target.value)}
        />
        <select
          className="filter-input"
          value={filters.sortBy || "createdAt"}
          onChange={(e) => onChange("sortBy", e.target.value)}
        >
          <option value="createdAt">Newest first</option>
          <option value="pricePerNight">Price</option>
          <option value="rating">Rating</option>
          <option value="name">Name</option>
        </select>
        <select
          className="filter-input"
          value={filters.order || "desc"}
          onChange={(e) => onChange("order", e.target.value)}
        >
          <option value="desc">Descending</option>
          <option value="asc">Ascending</option>
        </select>
      </div>

      <div className="flex gap-2.5 flex-wrap mb-3">
        <input
          type="text"
          className="filter-input"
          placeholder="City"
          value={filters.city || ""}
          onChange={(e) => onChange("city", e.target.value)}
        />
        <input
          type="number"
          className="filter-input"
          placeholder="Min price (₹)"
          value={filters.minPrice || ""}
          onChange={(e) => onChange("minPrice", e.target.value)}
        />
        <input
          type="number"
          className="filter-input"
          placeholder="Max price (₹)"
          value={filters.maxPrice || ""}
          onChange={(e) => onChange("maxPrice", e.target.value)}
        />
        <input
          type="number"
          className="filter-input"
          placeholder="Guests"
          value={filters.guests || ""}
          onChange={(e) => onChange("guests", e.target.value)}
        />
        <select
          className="filter-input"
          value={filters.propertyType || ""}
          onChange={(e) => onChange("propertyType", e.target.value)}
        >
          <option value="">Any property type</option>
          {propertyTypes.map((type) => (
            <option key={type} value={type}>
              {type[0].toUpperCase() + type.slice(1)}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-1.5 flex-wrap mb-3">
        {amenityOptions.map((amenity) => (
          <button
            key={amenity}
            type="button"
            className={`border rounded-full px-3.5 py-1.5 text-sm capitalize focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-500 ${
              localAmenities.includes(amenity)
                ? "bg-pine-900 text-white border-pine-900"
                : "border-line bg-sand-50 text-ink-600"
            }`}
            onClick={() => toggleAmenity(amenity)}
          >
            {amenity}
          </button>
        ))}
      </div>

      <div className="flex gap-2.5 mt-2">
        <button className="btn btn-primary" onClick={onApply}>
          Apply filters
        </button>
        <button
          className="btn btn-outline"
          onClick={() => {
            setLocalAmenities([]);
            onReset();
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}

export default SearchFilterBar;
