# Quadratic Graph Plotter System — Backend Upgrade

## Architecture

Frontend:
- HTML
- CSS
- JavaScript
- Plotly.js

Backend:
- Node.js
- Express
- MongoDB / Mongoose
- bcryptjs
- JWT
- CORS

## Database collections

### users
Stores:
- username
- email
- passwordHash
- timestamps

### graphs
Stores:
- userId
- a, b, c
- formatted equation
- discriminant
- root type
- real roots
- vertex
- axis of symmetry
- timestamps

## API

### Authentication
- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/auth/me`

### Graphs
- POST `/api/graphs`
- GET `/api/graphs`
- GET `/api/graphs/:id`
- DELETE `/api/graphs/:id`
- DELETE `/api/graphs`
- GET `/api/graphs/stats`

## Setup

1. Open a terminal in `backend/`.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `MONGO_URI` and `JWT_SECRET`.
5. Start MongoDB or use MongoDB Atlas.
6. Run `npm run dev`.
7. Open `http://localhost:5000`.

The Node server also serves the frontend files.

## Important

The backend recalculates quadratic results when a graph is saved. This prevents the browser from being the only source of truth for stored mathematical results.


## Authentication flow

The public landing page now provides explicit Login and Create Account actions.
Dashboard, graph plotting, and history are intended for authenticated users.

Flow:
Home -> Create Account/Login -> Dashboard -> Plot Graph -> Save -> History
