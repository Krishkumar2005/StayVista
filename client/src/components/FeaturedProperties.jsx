import { useEffect, useState } from "react";
import { fetchFeaturedProperties } from "../api/properties";
import PropertyCard from "./PropertyCard.jsx";
import Loader from "./Loader.jsx";
import ErrorState from "./ErrorState.jsx";

function FeaturedProperties() {
  const [properties, setProperties] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | error

  const load = () => {
    setStatus("loading");
    fetchFeaturedProperties()
      .then((data) => {
        setProperties(data);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(load, []);

  return (
    <section className="py-14 md:py-18" id="featured">
      <div className="max-w-container mx-auto px-6">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Curated picks</span>
            <h2>Featured properties</h2>
          </div>
        </div>

        {status === "loading" && <Loader label="Fetching featured stays..." />}
        {status === "error" && <ErrorState message="Couldn't load featured properties." onRetry={load} />}
        {status === "success" && properties.length === 0 && (
          <div className="state-box">No featured properties yet - check back soon.</div>
        )}
        {status === "success" && properties.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedProperties;
