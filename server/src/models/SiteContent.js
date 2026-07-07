const mongoose = require("mongoose");

// This is the whole point of the "no code changes for content updates" requirement.
// Instead of hardcoding hero text, offers, reviews, FAQs etc into React components,
// every editable chunk of the homepage lives here as a { key, value } document.
// The admin/dashboard can PUT to /api/content/:key and the homepage re-fetches.
//
// `value` is intentionally a Mixed type - the shape depends on the key
// (hero is an object, offers/faqs/reviews are arrays, etc). Not the most
// "typed" approach but it's what makes this genuinely CMS-like without
// building out a full page builder for a booking assignment.
const siteContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      enum: ["hero", "offers", "reviews", "faqs", "footer"],
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },
    updatedBy: {
      type: String,
      default: "admin",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SiteContent", siteContentSchema);
