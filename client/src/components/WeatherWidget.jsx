import { useEffect, useState } from "react";
import { fetchCurrentWeather } from "../api/content";

const conditionEmoji = {
  Clear: "☀️",
  Clouds: "☁️",
  Rain: "🌧️",
  Drizzle: "🌦️",
  Thunderstorm: "⛈️",
  Snow: "❄️",
  Mist: "🌫️",
};

// Cities matching the properties we list - keeps the dropdown relevant to
// where a guest might actually be travelling to, instead of a random list.
const cityOptions = ["Mumbai", "Goa", "Manali", "Jaipur", "Alleppey", "Jaisalmer", "Lonavala", "Rishikesh"];

function WeatherWidget() {
  const [city, setCity] = useState("Mumbai");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);

    fetchCurrentWeather(city)
      .then((data) => {
        if (!cancelled) setWeather(data);
      })
      .catch(() => {
        if (!cancelled) {
          setWeather(null);
          setError(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [city]);

  return (
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-3.5 min-h-[40px]">
        {loading && <p className="text-ink-600 text-sm m-0">Checking weather for {city}...</p>}
        {!loading && error && <p className="text-ink-600 text-sm m-0">Couldn't load weather right now.</p>}
        {!loading && !error && weather && (
          <>
            <span className="text-3xl" aria-hidden="true">
              {conditionEmoji[weather.condition] || "🌤️"}
            </span>
            <div>
              <p className="font-semibold text-pine-900 m-0 flex items-center gap-2">
                {weather.city}
                {weather.isMocked && (
                  <span className="font-mono text-[0.65rem] px-1.5 py-0.5 rounded bg-sand-100 text-ink-600 uppercase">
                    demo data
                  </span>
                )}
              </p>
              <p className="mt-0.5 mb-0 text-sm text-ink-600">
                <span className="numeric">{weather.temperature}°C</span> · {weather.condition} · Humidity {weather.humidity}%
              </p>
            </div>
          </>
        )}
      </div>

      {/* Lets the user check weather for whichever destination they're planning to book,
          instead of the widget being locked to one hardcoded city. */}
      <select
        className="px-3 py-2 rounded-sm border border-line bg-white text-sm text-pine-900 font-semibold"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        aria-label="Choose a city to check weather for"
      >
        {cityOptions.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </div>
  );
}

export default WeatherWidget;
