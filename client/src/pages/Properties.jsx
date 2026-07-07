import { useEffect, useState, useCallback } from "react";
import { fetchProperties } from "../api/properties";
import SearchFilterBar from "../components/SearchFilterBar.jsx";
import PropertyCard from "../components/PropertyCard.jsx";
import Pagination from "../components/Pagination.jsx";
import Loader from "../components/Loader.jsx";
import ErrorState from "../components/ErrorState.jsx";

const defaultFilters = {
  search: "",
  city: "",
  minPrice: "",
  maxPrice: "",
  guests: "",
  propertyType: "",
  amenities: "",
  sortBy: "createdAt",
  order: "desc",
};

function Properties() {
  const [draftFilters, setDraftFilters] = useState(defaultFilters);
  const [appliedFilters, setAppliedFilters] = useState(defaultFilters);
  const [page, setPage] = useState(1);
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [status, setStatus] = useState("loading");

  const loadProperties = useCallback(() => {
    setStatus("loading");
    const params = { ...appliedFilters, page, limit: 9 };
    Object.keys(params).forEach((key) => {
      if (params[key] === "") delete params[key];
    });

    fetchProperties(params)
      .then((data) => {
        setProperties(data.properties);
        setPagination(data.pagination);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  }, [appliedFilters, page]);

  useEffect(loadProperties, [loadProperties]);

  const handleChange = (field, value) => {
    setDraftFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleApply = () => {
    setPage(1);
    setAppliedFilters(draftFilters);
  };

  const handleReset = () => {
    setDraftFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
    setPage(1);
  };

  return (
    <div className="max-w-container mx-auto px-6 pt-10 pb-18">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Browse</span>
          <h1>All properties</h1>
        </div>
        {pagination && (
          <p className="text-ink-600 text-sm m-0">{pagination.totalResults} stays found</p>
        )}
      </div>

      <SearchFilterBar
        filters={draftFilters}
        onChange={handleChange}
        onApply={handleApply}
        onReset={handleReset}
      />

      {status === "loading" && <Loader label="Fetching properties..." />}
      {status === "error" && <ErrorState message="Couldn't load properties." onRetry={loadProperties} />}

      {status === "success" && properties.length === 0 && (
        <div className="state-box">No properties match those filters. Try widening your search.</div>
      )}

      {status === "success" && properties.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            onPageChange={(newPage) => {
              setPage(newPage);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}
    </div>
  );
}

export default Properties;
