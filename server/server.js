require("dotenv").config();
require("./src/models"); // registers every Mongoose model before anything else touches the DB
const app = require("./src/app");
const connectDB = require("./src/config/db");

const PORT = process.env.PORT || 5000;

// Connect to the DB first, only start listening once that succeeds -
// no point accepting requests we can't actually serve.
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`StayVista server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
  });
});

// Don't let an unhandled promise rejection silently kill the process without a trace
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Rejection:", err.message);
  process.exit(1);
});
