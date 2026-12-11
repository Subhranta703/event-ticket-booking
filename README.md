# TicketCraft — Event Ticket Booking System

A full-stack Event Ticket Booking System built with **Node.js, Express.js, MongoDB, JWT, Jest, Supertest, and React (Vite + Tailwind CSS)**. The project follows Test-Driven Development (TDD), Clean Code principles, and secure booking practices.

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Local Setup Instructions](#local-setup-instructions)
- [API Endpoints](#api-endpoints)
- [Test Report](#test-report)
- [Application Screenshots](#application-screenshots)
- [My AI Usage](#my-ai-usage)

---

## Features

- **Authentication & Role-Based Access Control (RBAC):** JWT-based user registration and login supporting `user` (Attendee) and `admin` (Organizer) roles.
- **Event Management (Admin):** Create, update, and delete events, dynamically add seats, and enforce unique `eventCode` values.
- **Event Discovery & Search:** Browse upcoming events and filter by name, venue, category, date range, and price range.
- **Atomic Ticket Booking & Cancellation:**
  - Enforces whole-number ticket quantities (≥ 1).
  - Prevents bookings for sold-out or past events.
  - Uses atomic MongoDB `$inc` operations with `findOneAndUpdate()` to prevent seat overbooking during concurrent requests.
  - Stores historical `totalPrice` at booking time.
  - Allows booking owners to cancel upcoming bookings and restores the corresponding available seats.

## Tech Stack

| Category | Technologies |
|---|---|
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Testing | Jest, Supertest |
| Frontend | React, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| HTTP Client | Axios |
| CI/CD | GitHub Actions |

## Project Structure

```text
event-ticket-booking/
├── .github/
│   └── workflows/
│       └── ci.yml
├── docs/
│   └── screenshots/
│       ├── event.png
│       └── admin.png
├── prompts/
│   └── section1.md
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── setup.js
│   │   ├── auth.test.js
│   │   ├── events.test.js
│   │   └── bookings.test.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── README.md
```

## Local Setup Instructions

### Prerequisites

- Node.js v18 or higher
- npm
- MongoDB connection string (MongoDB Atlas or local MongoDB instance)
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Subhranta703/event-ticket-booking.git

cd event-ticket-booking
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Configure the following environment variables in `backend/.env`:

```env
PORT=5000
MONGO_URI=<your_mongodb_connection_string>
JWT_SECRET=<your_jwt_secret>
```

Start the backend development server:

```bash
npm run dev
```

The backend API will be available at:

`http://localhost:5000`

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create the frontend environment file:

```bash
cp .env.example .env
```

Start the React development server:

```bash
npm run dev
```

The frontend application will be available at:

`http://localhost:5173`

> **Note:** Ensure that the frontend environment variables and backend API URL are configured correctly in their respective `.env` files.

## API Endpoints

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register a new user or admin |
| POST | `/api/auth/login` | Public | Authenticate user and return JWT |
| GET | `/api/events` | Protected | List all upcoming events |
| GET | `/api/events/search` | Protected | Filter events by name, venue, category, date, or price |
| POST | `/api/events` | Admin | Create a new event |
| PUT | `/api/events/:id` | Admin | Update event details |
| DELETE | `/api/events/:id` | Admin | Delete an event |
| POST | `/api/events/:id/add-seats` | Admin | Add seats to an existing event |
| POST | `/api/events/:id/book` | Protected | Book tickets for an upcoming event |
| GET | `/api/bookings/me` | Protected | View logged-in user's booking history |
| POST | `/api/bookings/:id/cancel` | Protected | Cancel a booking and restore available seats |

## Test Report

The backend uses **Jest and Supertest** for automated integration testing.

Run the test suite with coverage:

```bash
cd backend
npm test
```

### Test Results

| Test Suite | Status |
|---|---|
| `auth.test.js` | PASS |
| `events.test.js` | PASS |
| `bookings.test.js` | PASS |

### Code Coverage

| Metric | Coverage |
|---|---:|
| Statements | 84.68% |
| Branches | 71.3% |
| Functions | 95% |
| Lines | 87.16% |

### Test Execution Summary

```text
Test Suites: 3 passed, 3 total
Tests:       12 passed, 12 total
Snapshots:   0 total
Time:        25.111 s
```

All 12 automated tests passed successfully.

## Application Screenshots

### 1. Event Discovery & Booking Dashboard

Displays the available events and the event discovery and booking interface.

![TicketCraft Event Dashboard](docs/screenshots/event.png)

### 2. Admin Event Management Panel

Displays the administrative interface for managing events.

![TicketCraft Admin Dashboard](docs/screenshots/admin.png)

## My AI Usage

### AI Tools Used

**Google Gemini** was used as an engineering pair-programmer throughout architecture design, Test-Driven Development (TDD), frontend UI structuring, and debugging.

### How I Used AI

**1. Architecture & Modular Design**

Used Gemini to help structure a clean separation of concerns across `models/`, `controllers/`, `middleware/`, and `routes/` in the Express backend. It also assisted with organizing a centralized Axios client and JWT interceptors on the React frontend.

**2. Test-Driven Development (TDD)**

Used AI assistance to draft initial Jest and Supertest integration test suites (`auth.test.js`, `events.test.js`, and `bookings.test.js`) following the Red-Green-Refactor workflow.

The tests covered scenarios such as duplicate event codes, invalid ticket quantities, past-event restrictions, and double cancellations.

**3. Debugging & Troubleshooting**

Collaborated with Gemini to diagnose and resolve:

- Mongoose 8 asynchronous pre-save hook changes, including removing legacy `next()` callbacks.
- MongoDB Atlas test database configuration for Jest.
- Duplicate React instance conflicts caused by package installation in the root directory.

**4. CI/CD & Documentation**

Used AI assistance to draft the GitHub Actions CI workflow (`.github/workflows/ci.yml`) and organize project documentation.

### Reflection on Workflow Impact

AI significantly accelerated boilerplate development and helped identify edge cases early during the Red phase of TDD.

However, every AI-generated implementation required hands-on verification. This included validating atomic seat updates using MongoDB conditions, ensuring sensitive `.env` credentials were excluded from version control, and manually testing user and admin workflows.

Combining AI assistance with iterative testing, manual code review, and verification helped keep the implementation reliable, maintainable, and easy to understand.

---
## Test Report

The backend uses **Jest and Supertest** for automated integration testing and code coverage analysis.

Run the test suite with coverage:

```bash
cd backend
npm test
```

### Code Coverage Report

```text
-----------------------|---------|----------|---------|---------|-------------------------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-----------------------|---------|----------|---------|---------|-------------------------------------
All files              |   84.68 |     71.3 |      95 |   87.16 |
 src                   |   92.85 |      100 |       0 |     100 |
  app.js               |   92.85 |      100 |       0 |     100 |
 src/controllers       |    77.3 |    72.04 |     100 |   79.85 |
  authController.js    |      84 |    88.23 |     100 |      84 | 11,28,36,47
  bookingController.js |   85.36 |     82.6 |     100 |   85.36 | 14,43,54,62,74,88
  eventController.js   |   70.66 |    62.26 |     100 |      75 | ...5,67,80,85,89,97,101,109,118,122
 src/middleware        |      90 |       90 |     100 |      90 |
  authMiddleware.js    |      90 |       90 |     100 |      90 | 15,20
 src/models            |   93.75 |       50 |     100 |     100 |
  Booking.js           |     100 |      100 |     100 |     100 |
  Event.js             |     100 |      100 |     100 |     100 |
  User.js              |      90 |       50 |     100 |     100 | 15
 src/routes            |     100 |      100 |     100 |     100 |
  authRoutes.js        |     100 |      100 |     100 |     100 |
  bookingRoutes.js     |     100 |      100 |     100 |     100 |
  eventRoutes.js       |     100 |      100 |     100 |     100 |
 tests                 |     100 |       50 |     100 |     100 |
  setup.js             |     100 |       50 |     100 |     100 | 5-30
-----------------------|---------|----------|---------|---------|-------------------------------------
```

### Test Execution Summary

```text
Test Suites: 3 passed, 3 total
Tests:       12 passed, 12 total
Snapshots:   0 total
Time:        25.111 s
Ran all test suites.
```

**All 12 automated tests passed across 3 test suites.**

The project achieved **84.68% statement coverage, 71.3% branch coverage, 95% function coverage, and 87.16% line coverage**.

**Developed by [Subhranta Kumar Nayak](https://github.com/Subhranta703)**

[GitHub Repository](https://github.com/Subhranta703/event-ticket-booking) | [LinkedIn](https://www.linkedin.com/in/subhranta-kumar-nayak-8917521b6/)