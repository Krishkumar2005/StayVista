const express = require("express");
const router = express.Router();
const {
  getAllContent,
  getContentByKey,
  upsertContent,
  getCurrentWeather,
} = require("../controllers/contentController");

router.get("/weather/current", getCurrentWeather); // before /:key so "weather" isn't read as a content key
router.get("/", getAllContent);
router.get("/:key", getContentByKey);
router.put("/:key", upsertContent);

module.exports = router;
