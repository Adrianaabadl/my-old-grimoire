const mongoose = require('mongoose');

// Images live in MongoDB because Vercel's filesystem is read-only.
const imageSchema = mongoose.Schema({
  filename: { type: String, required: true, unique: true },
  contentType: { type: String, required: true },
  data: { type: Buffer, required: true },
});

module.exports = mongoose.model('Image', imageSchema);
