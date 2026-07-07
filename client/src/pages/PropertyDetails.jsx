import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchPropertyById } from "../api/properties";
import Loader from "../components/Loader.jsx";
import ErrorState from "../components/ErrorState.jsx";

function PropertyDetails() {
  const { id } = useParams();
  const [property, setProperty] = useState(null);
  const [status, setStatus] = useState("loading");
  const [activeImage, setActiveImage] = useState(0);

  const load = () => {
    setStatus("loading");
    fetchPropertyById(id)
      .then((data) => {
        setProperty(data);
        setActiveImage(0);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(load, [id]);

  if (status === "loading") return <div className="max-w-container mx-auto px-6 pt-12"><Loader label="Loading property..." /></div>;
  if (status === "error") return <div className="max-w-container mx-auto px-6 pt-12"><ErrorState message="Couldn't load this property." onRetry={load} /></div>;
  if (!property) return null;

  const { name, images, location, description, pricePerNight, rating, reviewCount, amenities, maxGuests, bedrooms, bathrooms } = property;

  return (
    <div className="max-w-container mx-auto px-6 pt-8 pb-18">
      <div>
        <div
          className="h-[420px] rounded-lg bg-cover bg-center"
          style={{ backgroundImage: `url(${images[activeImage]})` }}
        />
        {images.length > 1 && (
          <div className="flex gap-2.5 mt-2.5">
            {images.map((img, index) => (
              <button
                key={img}
                className={`w-[72px] h-14 rounded-sm bg-cover bg-center border-2 ${
                  index === activeImage ? "border-gold-500" : "border-transparent"
                }`}
                style={{ backgroundImage: `url(${img})` }}
                onClick={() => setActiveImage(index)}
                aria-label={`View image ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr] gap-10 mt-8">
        <div>
          <p className="text-gold-500 font-semibold text-sm uppercase tracking-wide">
            {location.city}{location.state ? `, ${location.state}` : ""}{location.address ? ` · ${location.address}` : ""}
          </p>
          <h1>{name}</h1>
          <div className="flex gap-4.5 text-ink-600 text-sm my-3 mb-7 flex-wrap">
            <span>★ {rating?.toFixed(1)} ({reviewCount} reviews)</span>
            <span>{maxGuests} guests</span>
            <span>{bedrooms} bedrooms</span>
            <span>{bathrooms} bathrooms</span>
          </div>

          <h3>About this place</h3>
          <p>{description}</p>

          <h3>Amenities</h3>
          <div className="flex gap-2 flex-wrap">
            {amenities.map((amenity) => (
              <span key={amenity} className="amenity-chip">{amenity}</span>
            ))}
          </div>
        </div>

        <aside className="self-start border border-line rounded-lg p-6 bg-white sticky top-24">
          <p className="text-2xl font-bold text-pine-900 mb-4">
            <span className="numeric">₹{pricePerNight.toLocaleString("en-IN")}</span>{" "}
            <span className="text-sm font-normal text-ink-600">/ night</span>
          </p>
          <Link to={`/booking/${property._id}`} className="btn btn-primary w-full mb-2.5">
            Book this stay
          </Link>
          <p className="text-xs text-ink-600 text-center m-0">You won't be charged yet. Review your total before confirming.</p>
        </aside>
      </div>
    </div>
  );
}

export default PropertyDetails;
