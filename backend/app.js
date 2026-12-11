const express = require('express');
const cors = require('cors');
const path = require('path');
const bookRoutes = require('./routes/book');
const userRoutes = require('./routes/user');

const app = express();

// Error objects have no enumerable `message`, so they would serialize to {}.
app.set('json replacer', (key, value) => (
  value instanceof Error ? { ...value, name: value.name, message: value.message } : value
));

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  process.env.CORS_ORIGIN,
  'https://my-old-grimoire-1wh3w5876-tromso.vercel.app',
  'https://my-old-grimoire-two.vercel.app'
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));
app.use(express.json());
app.use('/images', express.static(path.join(__dirname, 'images')));
app.use('/api/books', bookRoutes);
app.use('/api/auth', userRoutes);

module.exports = app;
