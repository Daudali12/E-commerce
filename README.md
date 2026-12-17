# Custom Tee Studio

A work-in-progress custom T-shirt design and ordering application. The first milestone establishes the monorepo and a local, browser-based design studio.

## Run locally

Install Node.js 20+ and MongoDB. Copy `frontend/.env.example` to `frontend/.env.local` and `backend/.env.example` to `backend/.env`, then configure the MongoDB URI and a strong JWT secret.

Run `npm install` at the project root. Start the API with `npm run dev:backend` and the web app with `npm run dev:frontend` in separate terminals. Open http://localhost:3000.

## Current milestone

The studio supports shirt color, size, text, image upload, style selection, front/back switching and a downloadable SVG preview. The API starts and connects to MongoDB. Cart, checkout, saved designs, admin, authentication, persistent uploads and production deployment are not implemented yet. Do not use this milestone to accept orders.
