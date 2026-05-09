# ExpertConnect – Real-Time Expert Session Booking System

A full-stack booking platform built with React (Web), Node.js, Express, MongoDB, and Socket.io.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Real-Time | Socket.io |
| Validation | express-validator (backend), custom hooks (frontend) |

---

## Project Structure

```
expert-session-booking/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── expertController.js    # GET /experts, GET /experts/:id
│   │   └── bookingController.js   # POST/GET/PATCH bookings
│   ├── models/
│   │   ├── Expert.js              # Expert schema with availableSlots
│   │   └── Booking.js             # Booking schema + unique index
│   ├── routes/
│   │   ├── expertRoutes.js
│   │   └── bookingRoutes.js       # Includes express-validator middleware
│   ├── middleware/
│   ├── server.js                  # Express + Socket.io entry point
│   ├── seed.js                    # Database seeder (12 experts)
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/index.html
│   └── src/
│       ├── context/
│       │   └── SocketContext.jsx  # Socket.io client context
│       ├── pages/
│       │   ├── ExpertList.jsx     # Screen 1: List + search + filter + pagination
│       │   ├── ExpertDetail.jsx   # Screen 2: Detail + real-time slots
│       │   ├── Booking.jsx        # Screen 3: Booking form + validation
│       │   └── MyBookings.jsx     # Screen 4: Bookings by email
│       ├── utils/
│       │   └── api.js             # Axios instance + API helpers
│       ├── App.jsx                # Router + Navbar
│       ├── App.css                # Global styles
│       └── index.js
└── README.md
```

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- MongoDB (local) OR MongoDB Atlas URI

### 1. Clone & Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

```bash
# backend/.env  (copy from .env.example)
PORT=5000
MONGO_URI=mongodb://localhost:27017/expert_booking
CLIENT_URL=http://localhost:3000
NODE_ENV=development

# frontend/.env  (copy from .env.example)
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

### 3. Seed the Database

```bash
cd backend
npm run seed
# Seeds 12 expert profiles with time slots for the next 14 weekdays
```

### 4. Start the Backend

```bash
cd backend
npm run dev        # Development (nodemon)
# OR
npm start          # Production
```

### 5. Start the Frontend

```bash
cd frontend
npm start
# Opens at http://localhost:3000
```

---

## API Reference

### Experts

| Method | Endpoint | Description | Query Params |
|--------|----------|-------------|--------------|
| GET | `/api/experts` | List all experts | `page`, `limit`, `category`, `search` |
| GET | `/api/experts/:id` | Expert details + slots grouped by date | — |

**GET /api/experts response:**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "total": 12,
    "page": 1,
    "limit": 6,
    "totalPages": 2,
    "hasNext": true,
    "hasPrev": false
  }
}
```

### Bookings

| Method | Endpoint | Description | Query/Body |
|--------|----------|-------------|------------|
| POST | `/api/bookings` | Create booking | Body: `expertId, name, email, phone, date, timeSlot, notes` |
| GET | `/api/bookings` | Bookings by email | Query: `?email=user@example.com` |
| PATCH | `/api/bookings/:id/status` | Update status | Body: `{ "status": "Confirmed" }` |

---

## Critical Requirements — Implementation Details

### 1. Double Booking Prevention (Race Condition Handled)

Two-layer protection:

**Layer 1 — Atomic MongoDB Update:**
```js
// In bookingController.js
const updatedExpert = await Expert.findOneAndUpdate(
  {
    _id: expertId,
    'availableSlots.date': date,
    'availableSlots.time': timeSlot,
    'availableSlots.isBooked': false,     // ← Only matches if NOT already booked
  },
  { $set: { 'availableSlots.$.isBooked': true } },
  { new: true, session }                   // ← Inside a MongoDB transaction
);
// Returns null if already booked → 409 Conflict
```

**Layer 2 — MongoDB Unique Index:**
```js
// In Booking.js model
bookingSchema.index(
  { expertId: 1, date: 1, timeSlot: 1 },
  { unique: true, partialFilterExpression: { status: { $ne: 'Cancelled' } } }
);
// DB-level uniqueness guarantee; catches any edge cases
```

### 2. Real-Time Slot Updates (Socket.io)

```
Client A views ExpertDetail → emits join_expert_room(expertId)
Client B books a slot       → server emits slot_booked to room expert_<expertId>
Client A receives event     → updates slot UI immediately (no refresh needed)
```

Events:
- `slot_booked` → marks slot as booked in real-time
- `slot_freed`  → restores slot when booking is cancelled

### 3. Validation

Backend: `express-validator` on every `POST /bookings` field
Frontend: Custom validation before submit (name, email, phone regex, notes max length)

---

## Booking Status Flow

```
Pending → Confirmed → Completed
   ↓
Cancelled (frees the slot via Socket.io)
```

---

## Features Checklist

- [x] Expert listing with search by name
- [x] Filter by category
- [x] Pagination (6 per page)
- [x] Loading skeletons + error states
- [x] Expert detail with bio, skills, rate
- [x] Available slots grouped by date
- [x] Real-time slot updates (Socket.io)
- [x] Booking form with full validation
- [x] Success confirmation screen
- [x] Disable booked slots
- [x] My Bookings by email
- [x] Booking status (Pending / Confirmed / Completed)
- [x] Cancel booking (frees the slot)
- [x] Race condition prevention (atomic update + unique index)
- [x] Environment variables
- [x] Proper error responses with HTTP status codes
- [x] Folder structure (routes / controllers / models)
