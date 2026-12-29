const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config();

console.log('[ENV CHECK]');
console.log('  MONGO_URI loaded:', !!process.env.MONGO_URI);
console.log('  MONGO_DB_NAME:', process.env.MONGO_DB_NAME || 'NOT SET');
console.log('  JWT_SECRET loaded:', !!process.env.JWT_SECRET);
console.log('[END ENV CHECK]\n');

// Connect MongoDB once at cold start
if (!mongoose.connections[0].readyState && process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI, {
    dbName: process.env.MONGO_DB_NAME,
  }).catch((err) => {
    console.error('MongoDB connection failed:', err.message);
  });
}

// Import app AFTER mongoose is initialized
const app = require('../app');

// Export for Vercel Serverless
module.exports = app;
