# EventFlow — Event Management System

A full-stack **MERN** (MongoDB, Express, React, Node.js) application for creating events, booking tickets, generating QR-code tickets, taking payments, and viewing an analytics dashboard.

## Features

- **Event Creation** — Organizers create events with multiple ticket tiers (General/VIP/etc.), venue, dates, and category.
- **Ticket Booking** — Attendees browse/search published events and book tickets against live tier inventory (prevents overselling).
- **QR Check-in** — On successful payment, a QR code is generated per booking (encodes booking reference + event/user). Organizers verify & check attendees in at the venue.
- **Payment Integration** — Pluggable payment layer: runs in **mock mode** out of the box (auto-success, zero config) and switches to real **Razorpay** if API keys are provided in `.env`.
- **Analytics Dashboard** — Organizer-only dashboard: total revenue, tickets sold, revenue-by-event, bookings-over-time, booking status breakdown, and check-in rate — built with Recharts.

## Architecture

This follows a clean, layered **MVC** architecture on the backend and a **component/page-based** architecture on the frontend — the standard structure expected in production MERN apps and interviews.

```
event-management-system/
├── backend/                     # Node.js + Express REST API
│   ├── config/
│   │   └── db.js                # MongoDB connection
│   ├── models/                  # Mongoose schemas (data layer)
│   │   ├── User.js
│   │   ├── Event.js
│   │   ├── Booking.js
│   │   └── Payment.js
│   ├── controllers/             # Business logic (service layer)
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── bookingController.js
│   │   ├── paymentController.js
│   │   └── analyticsController.js
│   ├── routes/                  # Route definitions (presentation layer)
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── paymentRoutes.js
│   │   └── analyticsRoutes.js
│   ├── middleware/
│   │   ├── authMiddleware.js    # JWT auth + role-based access control
│   │   └── errorMiddleware.js   # Centralized error handling
│   ├── utils/
│   │   ├── generateToken.js     # JWT signing
│   │   └── generateQR.js        # QR code generation (qrcode lib)
│   ├── server.js                # App entrypoint
│   ├── .env.example
│   └── package.json
│
├── frontend/                    # React (Vite) SPA
│   ├── src/
│   │   ├── api/axios.js         # Axios instance with JWT interceptor
│   │   ├── context/AuthContext.jsx  # Global auth state
│   │   ├── components/          # Reusable UI (Navbar, EventCard, ProtectedRoute)
│   │   ├── pages/                # Route-level views
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx / Register.jsx
│   │   │   ├── EventDetails.jsx  # booking + payment + QR flow
│   │   │   ├── CreateEvent.jsx
│   │   │   ├── MyBookings.jsx
│   │   │   ├── CheckIn.jsx       # organizer QR check-in
│   │   │   └── Dashboard.jsx     # analytics charts
│   │   ├── App.jsx               # Routes
│   │   ├── main.jsx
│   │   └── index.css             # Dark themed design system
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

### Why this structure?
- **Separation of concerns**: routes only define endpoints, controllers hold logic, models hold schema/data rules — easy to test and extend.
- **Role-based access control**: `attendee`, `organizer`, `admin` roles gate routes via middleware, not scattered `if` checks.
- **Stateless auth**: JWT tokens, no server-side sessions — scales horizontally.
- **Idempotent payment → booking flow**: Booking (`pending`) → Payment Order → Payment Verify → Booking Confirm (QR generated only after payment is verified `paid`), so tickets are never issued without payment.

## Getting Started

### 1. Backend

```bash
cd backend
cp .env.example .env     # then edit MONGO_URI / JWT_SECRET as needed
npm install
npm run dev               # starts on http://localhost:5000
```

Requires a running MongoDB instance (local `mongod` or a MongoDB Atlas URI in `.env`).

### 2. Frontend

```bash
cd frontend
npm install
npm run dev               # starts on http://localhost:5173
```

The Vite dev server proxies `/api` requests to `http://localhost:5000`, so no CORS config is needed locally.

### 3. Try it out

1. Register as an **Organizer**, create an event with ticket tiers.
2. Register/login as an **Attendee** (or log out and register a second account), book a ticket — payment runs in mock mode automatically and succeeds instantly, generating a QR ticket.
3. Log back in as the **Organizer**, go to **QR Check-in**, paste the QR's JSON payload (or the booking reference) to check the attendee in.
4. Visit **Dashboard** as the organizer to see live analytics.

## Payment Integration Notes

- By default (no keys in `.env`) the app runs in **mock payment mode** — orders are created and instantly marked successful, so you can demo the entire flow with zero external setup.
- To use real **Razorpay** payments, set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `backend/.env`. The backend automatically switches to real order creation + signature verification. On the frontend, integrate the Razorpay Checkout widget in `EventDetails.jsx` where the mock verify call currently happens (clearly commented in the code).

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router, Axios, Recharts (charts), Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| QR Codes | `qrcode` npm package |
| Payments | Mock provider (default) / Razorpay-ready |

## Possible Extensions

- Real camera-based QR scanning on the Check-in page (`html5-qrcode` / `jsqr`) — the handler is already isolated so you just need to feed it the decoded string.
- Email/SMS ticket delivery after booking confirmation.
- Admin panel for platform-wide moderation.
- Refunds & waitlists.
