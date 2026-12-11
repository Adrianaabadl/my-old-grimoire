const dotenv = require('dotenv');
const mongoose = require('mongoose');
const app = require('../app');

dotenv.config();

// Connect MongoDB once at cold start
if (!mongoose.connections[0].readyState) {
  mongoose.connect(process.env.MONGO_URI, {
    dbName: process.env.MONGO_DB_NAME
  }).catch(err => {
    console.error('MongoDB connection failed:', err.message);
  });
}

console.log('[ENV CHECK]');
console.log('  MONGO_URI loaded:', !!process.env.MONGO_URI);
console.log('  MONGO_DB_NAME:', process.env.MONGO_DB_NAME || 'NOT SET');
console.log('  JWT_SECRET loaded:', !!process.env.JWT_SECRET);
console.log('[END ENV CHECK]\n');

// Export for Vercel Serverless
module.exports = app;
