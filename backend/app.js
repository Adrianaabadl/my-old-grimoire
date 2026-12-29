const express = require('express');
const cors = require('cors');
const path = require('path');
const bookRoutes = require('./routes/book');
const userRoutes = require('./routes/user');
const imageCtrl = require('./controllers/image');

const app = express();

// Error objects have no enumerable `message`, so they would serialize to {}.
app.set('json replacer', (key, value) => (
  value instanceof Error ? { ...value, name: value.name, message: value.message } : value
));

app.use(cors({
  origin: (origin, callback) => {
    const isLocal = origin && origin.includes('localhost');
    const isVercel = origin && origin.includes('vercel.app');
    const isAllowed = !origin || isLocal || isVercel;

    if (isAllowed) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
}));
app.use(express.json());
app.use('/images', express.static(path.join(__dirname, 'images')));
app.get('/images/:filename', imageCtrl.getImage);
app.use('/api/books', bookRoutes);
app.use('/api/auth', userRoutes);

module.exports = app;
