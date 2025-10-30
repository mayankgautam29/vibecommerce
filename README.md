# Mock E‑Com Cart — Vibe Commerce Assignment

This repository contains a full-stack mock e-commerce cart to demonstrate add/remove items, cart totals, and a mock checkout flow.

Structure:
- /backend - Node/Express + MongoDB (Mongoose)
- /frontend - Vite + React SPA

Important:
- Uses MongoDB for persistence. Set MONGO_URI in /backend/.env or use local MongoDB.
- Seed example products with `npm run seed` in /backend
- Start backend: `cd backend && npm install && npm run dev`
- Start frontend: `cd frontend && npm install && npm run dev`
- Frontend uses VITE_API_URL to point to backend (defaults to http://localhost:5000)

Submission notes:
- Includes mock products, cart APIs, and checkout that stores a receipt.
- To create demo video: record the app running locally (suggested: Loom or OBS). I can't record for you, but instructions are in backend/README.
