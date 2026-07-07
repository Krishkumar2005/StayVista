import { useEffect, useState } from "react";
import { fetchAllContent } from "../api/content";
import HeroBanner from "../components/HeroBanner.jsx";
import FeaturedProperties from "../components/FeaturedProperties.jsx";
import OffersSection from "../components/OffersSection.jsx";
import ReviewsSection from "../components/ReviewsSection.jsx";
import FAQSection from "../components/FAQSection.jsx";
import Loader from "../components/Loader.jsx";
import ErrorState from "../components/ErrorState.jsx";

function Home() {
  const [content, setContent] = useState(null);
  const [status, setStatus] = useState("loading");

  const load = () => {
    setStatus("loading");
    fetchAllContent()
      .then((data) => {
        setContent(data);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(load, []);

  if (status === "loading") {
    return (
      <div className="max-w-container mx-auto px-6 pt-16">
        <Loader label="Loading the homepage..." />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="max-w-container mx-auto px-6 pt-16">
        <ErrorState message="Couldn't load homepage content." onRetry={load} />
      </div>
    );
  }

  return (
    <>
      <HeroBanner hero={content?.hero} />
      <FeaturedProperties />
      <OffersSection offers={content?.offers} />
      <ReviewsSection reviews={content?.reviews} />
      <FAQSection faqs={content?.faqs} />
    </>
  );
}

export default Home;
