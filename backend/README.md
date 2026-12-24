# My Old Grimoire - Backend

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in `MONGO_URI` and `JWT_SECRET`.
3. `npm run dev` (or `npm start`)

The API runs on `http://localhost:4000`.

## Dependencies

- express: server and routes
- mongoose: MongoDB connection and models
- bcrypt: password hashing
- jsonwebtoken: auth tokens
- multer: image uploads
- cors: front-end access (port 3000)
- dotenv: environment variables
- mongoose-unique-validator: unique email

## Dev Dependencies

- nodemon: auto-restart on changes


## Mongo Atlas

mongodb.com/cloud/atlas/register.

## Architecture

```text
┌─────────────────────────────────┐   ┌─────────────────────────────────┐
│      ENV VARIABLES (local)      │   │    ENV VARIABLES (production)   │
│           backend/.env          │   │     Vercel project settings     │
└─────────────────────────────────┘   └─────────────────────────────────┘
                 ▼                                     ▼
┌─────────────────────────────────┐   ┌─────────────────────────────────┐
│       ENTRY POINT (local)       │   │       ENTRY POINT (Vercel)      │
│            server.js            │   │           api/index.js          │
│    dotenv.config() loads .env   │   │   variables provided by Vercel  │
│connects MongoDB, opens port 4000│   │  connects MongoDB, exports app  │
└─────────────────────────────────┘   └─────────────────────────────────┘
                 └──────────────────┬──────────────────┘
                                    ▼
┌───────────────────────────────────────────────────────────────────────┐
│                          EXPRESS APP: app.js                          │
│               GLOBAL MIDDLEWARE: cors() → express.json()              │
│         sends each request to the right route based on its URL        │
└───────────────────────────────────────────────────────────────────────┘
       /api/auth               /api/books            /images/:filename
           ▼                        ▼                        ▼
┌─────────────────────┐  ┌─────────────────────┐             │
│        ROUTES       │  │        ROUTES       │             │
│    routes/user.js   │  │    routes/book.js   │             │
└─────────────────────┘  └─────────────────────┘             │
           │                        ▼                        │
           │             ┌─────────────────────┐             │
           │             │      MIDDLEWARE     │             │
           │             │  (protected routes) │             │
           │             │      1. auth.js     │             │
           │             │ 2. multer-config.js │             │
           │             └─────────────────────┘             │
           ▼                        ▼                        ▼
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│      CONTROLLER     │  │      CONTROLLER     │  │      CONTROLLER     │
│ controllers/user.js │  │ controllers/book.js │  │ controllers/image.js│
└─────────────────────┘  └─────────────────────┘  └─────────────────────┘
           │                        │       └─────────┐      │
           ▼                        ▼                 ▼      ▼
┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐
│        MODEL        │  │        MODEL        │  │        MODEL        │
│    models/User.js   │  │    models/Book.js   │  │   models/Image.js   │
└─────────────────────┘  └─────────────────────┘  └─────────────────────┘
           └────────────────────────┼────────────────────────┘
                                    ▼
┌───────────────────────────────────────────────────────────────────────┐
│                        DATABASE: MongoDB Atlas                        │
│                   collections: users, books, images                   │
└───────────────────────────────────────────────────────────────────────┘
```

`auth.js` runs on every protected route. `multer-config.js` only runs when creating or updating a book.

### What each piece does

| Piece | What it does |
|---|---|
| `server.js` | Connects to MongoDB and opens port 4000 on your computer |
| `api/index.js` | Connects to MongoDB and hands the app over to Vercel |
| `app.js` | Configures Express: CORS, JSON and routes |
| `routes/user.js` | Maps `/signup` and `/login` to their functions |
| `routes/book.js` | Maps each book action to its function |
| `middleware/auth.js` | Verifies the token and stores the user's ID in `req.auth` |
| `middleware/multer-config.js` | Receives the image and makes it available in `req.file` |
| `controllers/user.js` | Creates accounts, checks passwords and generates the token |
| `controllers/book.js` | Creates, lists, updates, deletes and rates books |
| `controllers/image.js` | Finds an image and sends it to the browser |
| `models/User.js` | Defines a user: email and hashed password |
| `models/Book.js` | Defines a book: title, author, ratings, etc. |
| `models/Image.js` | Defines an image: filename, type and bytes |

https://github.com/getify/you-dont-know-js

## API Methods

| Method + Path | Final URL | Handler Chain | Access |
|---|---|---|---|
| GET / | /api/books | getAllBooks | public |
| GET /bestrating | /api/books/bestrating | getBestRating | public |
| GET /:id | /api/books/:id | getOneBook | public |
| POST / | /api/books | auth → multer → createBook | protected |
| PUT /:id | /api/books/:id | auth → multer → updateBook | protected |
| DELETE /:id | /api/books/:id | auth → deleteBook | protected |
| POST /:id/rating | /api/books/:id/rating | auth → rateBook | protected |
