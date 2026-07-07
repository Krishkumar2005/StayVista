const SiteContent = require("../models/SiteContent");
const ApiError = require("../utils/ApiError");
const ApiResponse = require("../utils/ApiResponse");
const asyncHandler = require("../utils/asyncHandler");
const { getWeather } = require("../services/weatherService");

// GET /api/content
// Returns every editable section in one shot so the homepage can render
// with a single request instead of five separate round trips.
const getAllContent = asyncHandler(async (req, res) => {
  const docs = await SiteContent.find();

  // Turn the array of {key, value} docs into a flat object like
  // { hero: {...}, offers: [...], faqs: [...] } - much easier for the client to use.
  const content = docs.reduce((acc, doc) => {
    acc[doc.key] = doc.value;
    return acc;
  }, {});

  res.status(200).json(new ApiResponse(200, content));
});

// GET /api/content/:key
const getContentByKey = asyncHandler(async (req, res) => {
  const doc = await SiteContent.findOne({ key: req.params.key });
  if (!doc) {
    throw new ApiError(404, `No content found for section '${req.params.key}'`);
  }
  res.status(200).json(new ApiResponse(200, doc.value));
});

// PUT /api/content/:key
// This is the whole "business users can update content without touching code"
// requirement in action - whoever runs the admin panel PUTs new JSON here
// and the homepage picks it up on next load. No deploy needed.
const upsertContent = asyncHandler(async (req, res) => {
  const { key } = req.params;
  const { value, updatedBy } = req.body;

  const validKeys = ["hero", "offers", "reviews", "faqs", "footer"];
  if (!validKeys.includes(key)) {
    throw new ApiError(400, `Unknown content section '${key}'. Must be one of: ${validKeys.join(", ")}`);
  }

  const doc = await SiteContent.findOneAndUpdate(
    { key },
    { value, updatedBy: updatedBy || "admin" },
    { new: true, upsert: true, runValidators: true }
  );

  res.status(200).json(new ApiResponse(200, doc, `'${key}' content updated`));
});

// GET /api/content/weather/current?city=Mumbai
const getCurrentWeather = asyncHandler(async (req, res) => {
  const { city } = req.query;
  const weather = await getWeather(city);
  res.status(200).json(new ApiResponse(200, weather));
});

module.exports = { getAllContent, getContentByKey, upsertContent, getCurrentWeather };
