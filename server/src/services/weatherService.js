// Small wrapper around OpenWeather so the "Current Weather" homepage widget
// isn't hardcoded. If no API key is configured (e.g. local dev without a key),
// we fall back to a clearly-labelled mock response instead of crashing the
// homepage - a booking site shouldn't go down just because weather is missing.

const FALLBACK_CITY = "Mumbai";

const getMockWeather = (city) => ({
  city,
  temperature: 29,
  condition: "Clear",
  humidity: 64,
  windSpeed: 12,
  icon: "01d",
  isMocked: true,
});

const getWeather = async (city = FALLBACK_CITY) => {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return getMockWeather(city);
  }

  try {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
      city
    )}&units=metric&appid=${apiKey}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`OpenWeather responded with ${response.status}`);
    }
    const data = await response.json();

    return {
      city: data.name,
      temperature: Math.round(data.main.temp),
      condition: data.weather?.[0]?.main || "N/A",
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      icon: data.weather?.[0]?.icon || "01d",
      isMocked: false,
    };
  } catch (err) {
    // Don't let a flaky third-party API break the homepage - degrade gracefully.
    console.warn("Weather API failed, serving fallback data:", err.message);
    return getMockWeather(city);
  }
};

module.exports = { getWeather };
