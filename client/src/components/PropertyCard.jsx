import { Link } from "react-router-dom";

function PropertyCard({ property }) {
  const { _id, name, images, location, pricePerNight, rating, amenities } = property;

  return (
    <Link
      to={`/properties/${_id}`}
      className="block rounded-lg overflow-hidden bg-white border border-line transition duration-200 hover:-translate-y-1 hover:shadow-lift"
    >
      <div
        className="h-[190px] bg-cover bg-center relative"
        style={{ backgroundImage: `url(${images?.[0]})` }}
      >
        <span className="absolute top-3 right-3 bg-pine-900/85 text-gold-400 px-2.5 py-1 rounded-full text-sm font-semibold">
          ★ {rating?.toFixed(1) || "New"}
        </span>
      </div>
      <div className="px-4.5 pt-4 pb-5">
        <p className="text-xs uppercase tracking-wide text-gold-500 font-semibold mb-1">
          {location?.city}{location?.state ? `, ${location.state}` : ""}
        </p>
        <h3 className="text-lg mb-2.5">{name}</h3>
        <div className="flex gap-1.5 flex-wrap mb-3">
          {(amenities || []).slice(0, 3).map((item) => (
            <span key={item} className="amenity-chip">{item}</span>
          ))}
        </div>
        <p className="font-semibold text-pine-900 m-0">
          <span className="numeric">₹{pricePerNight?.toLocaleString("en-IN")}</span> / night
        </p>
      </div>
    </Link>
  );
}

export default PropertyCard;
