require("dotenv").config();
const mongoose = require("mongoose");

// Keeping this simple on purpose - one connection, reused everywhere.
// If it fails we crash the process instead of limping along with a dead DB.
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected -> ${conn.connection.host}/${conn.connection.name}`);
  } catch (err) {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  }
};

module.exports = connectDB;
