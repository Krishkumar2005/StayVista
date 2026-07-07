import { Link } from "react-router-dom";
import WeatherWidget from "./WeatherWidget.jsx";

function HeroBanner({ hero }) {
  const backgroundImage = hero?.backgroundImage || "https://images.unsplash.com/photo-1566073771259-6a8506099945";

  return (
    <section
      className="relative text-white bg-cover bg-center pt-24 md:pt-24"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(15,43,38,0.72), rgba(15,43,38,0.86)), url(${backgroundImage})`,
      }}
    >
      <div className="max-w-container mx-auto px-6 max-w-[720px] pb-12 md:pb-18">
        <span className="eyebrow text-gold-400">StayVista</span>
        <h1 className="text-white font-semibold text-[2.1rem] md:text-[3.4rem] leading-tight mb-4">
          {hero?.title || "Find your next stay, without the guesswork"}
        </h1>
        <p className="text-white/85 text-lg max-w-[560px] mb-0">
          {hero?.subtitle ||
            "Handpicked homes and villas across India - book in minutes, pay only for what you use."}
        </p>
        <div className="flex gap-3.5 mt-7 flex-wrap">
          <Link to={hero?.ctaLink || "/properties"} className="btn btn-primary">
            {hero?.ctaText || "Explore Stays"}
          </Link>
          <a href="#featured" className="btn btn-ghost">
            See featured homes
          </a>
        </div>
      </div>

      {/* the "boarding pass" strip - a perforated divider carrying the weather widget */}
      <div className="bg-sand-50 border-t-2 border-dashed border-pine-900/20 py-5">
        <div className="max-w-container mx-auto px-6">
          <WeatherWidget />
        </div>
      </div>
    </section>
  );
}

export default HeroBanner;
