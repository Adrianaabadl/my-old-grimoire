# My Old Grimoire - Backend

## Setup

1. `npm install`
2. Create `backend/.env` (never commit it):

   ```bash
   MONGO_URI=<your MongoDB Atlas connection string>
   MONGO_DB_NAME=test
   JWT_SECRET=<a long random string>
   ```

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

## Dev Dependencies

- nodemon: auto-restart on changes
- eslint, eslint-config-airbnb-base, eslint-plugin-import: code style

## Lint

`npx eslint . --ext .js` (add `--fix` to fix style errors automatically). GitHub Actions runs it on every push to `dev` and on pull requests.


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
| POST /signup | /api/auth/signup | signup | public |
| POST /login | /api/auth/login | login | public |
| GET /images/:filename | /images/:filename | getImage | public |
| GET / | /api/books | getAllBooks | public |
| GET /bestrating | /api/books/bestrating | getBestRating | public |
| GET /:id | /api/books/:id | getOneBook | public |
| POST / | /api/books | auth → multer → createBook | protected |
| PUT /:id | /api/books/:id | auth → multer → updateBook | protected |
| DELETE /:id | /api/books/:id | auth → deleteBook | protected |
| POST /:id/rating | /api/books/:id/rating | auth → rateBook | protected |
