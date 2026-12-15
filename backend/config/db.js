/**
 * MongoDB connection (Mongoose) with a safe in-memory fallback when the
 * database is not reachable.
 */
let mongoose = null;
try {
  mongoose = require('mongoose');
} catch (e) {
  mongoose = null;
}

let isMongoConnected = false;

const connectDB = async () => {
  if (!mongoose) {
    console.log('[MongoDB] Mongoose is not installed. Using in-memory vault fallback.');
    return null;
  }

  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/platewise';
  try {
    const conn = await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 3000,
    });
    isMongoConnected = true;
    console.log(`[MongoDB] Connected to ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (err) {
    isMongoConnected = false;
    console.warn(`[MongoDB] Could not connect. Using in-memory vault fallback: ${err.message}`);
    return null;
  }
};

const getMongoStatus = () => isMongoConnected;

module.exports = {
  connectDB,
  getMongoStatus,
};
