# Event Plan Server (`even-plan-sarver`)

Backend REST API server for the **Event Plan** web application, built with **Node.js**, **Express 5**, and **MongoDB**. It serves event catalog and informational content, client testimonials, event planning requests, and consultation meeting bookings.

---

## Tech Stack

- **Runtime:** Node.js (CommonJS)
- **Framework:** [Express](https://expressjs.com/) `^5.3.0`
- **Database:** [MongoDB](https://www.mongodb.com/) Node.js Driver `^7.8.0` (database: `event-plan`)
- **Middleware & Config:** `cors` `^2.8.6`, `dotenv` `^18.0.9`

---

## Project Structure

```text
even-plan-sarver/
├── src/
│   ├── app.js                         # Express app configuration & middleware
│   ├── config/
│   │   └── db.js                      # MongoDB client connection & collection helper
│   ├── controllers/
│   │   ├── content.controller.js      # Read-only content & service detail handlers
│   │   ├── eventRequest.controller.js # CRUD handlers for event requests
│   │   ├── meeting.controller.js      # Consultation booking handlers
│   │   └── testimonial.controller.js  # Testimonial fetch & submission handlers
│   ├── routes/
│   │   ├── index.js                   # Root router mounting all route modules
│   │   ├── content.routes.js          # Public content & services routes
│   │   ├── eventRequest.routes.js     # /event-requests routes
│   │   ├── meeting.routes.js          # /meetings routes
│   │   └── testimonial.routes.js      # /testimonials routes
│   └── utils/
│       └── validation.js              # ObjectId validation & payload normalization
├── .env.example                       # Environment variable template
├── .gitignore
├── index.js                           # Application entry point
├── package.json
└── README.md
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended; `npm run dev` uses Node's built-in `--watch` flag)
- A **MongoDB** database or Atlas cluster

### Installation

1. Clone the repository and navigate into the project directory:
   ```bash
   git clone <your-repo-url>
   cd even-plan-sarver
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory based on `.env.example`:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/?retryWrites=true&w=majority
   ```

### Running the Server

- **Production:**
  ```bash
  npm start
  ```
- **Development (auto-reload with `node --watch`):**
  ```bash
  npm run dev
  ```

Once connected to MongoDB, the server listens on `process.env.PORT` (defaulting to `5000`).

---

## MongoDB Collections

All data is stored in the `event-plan` MongoDB database across the following collections:

| Collection | Used By |
| :--- | :--- |
| `achievements` | `GET /achievements` |
| `events` | `GET /events`, `GET /events/:id` |
| `services` | `GET /services`, `GET /services/:serviceId` |
| `reasons` | `GET /reasons` |
| `testimonials` | `GET /testimonials`, `POST /testimonials` |
| `howwework` | `GET /howwework` |
| `FAQ` | `GET /faq` |
| `eventRequests` | `GET /event-requests`, `POST /event-requests`, `PATCH /event-requests/:id`, `DELETE /event-requests/:id` |
| `meetings` | `GET /meetings`, `POST /meetings`, `DELETE /meetings/:id` |

---

## API Reference

### Health / Root

- **`GET /`**
  - Returns `"the server home"` to verify the server is running.

---

### Content & Services

- **`GET /achievements`** — Returns all documents from the `achievements` collection.
- **`GET /events`** — Returns all documents from the `events` collection.
- **`GET /events/:id`** — Returns a single event by MongoDB `ObjectId` or `eventId`.
  - `404` if no matching event is found
- **`POST /events`** — *(Admin only)* Creates a new event in the `events` collection (requires admin Better Auth session token or `x-admin-secret`).
  - `401` if unauthenticated, `403` if caller is a `customer`
- **`DELETE /events/:id`** — *(Admin only)* Deletes an event by `ObjectId` or `eventId`.
- **`GET /services`** — Returns all documents from the `services` collection.
- **`GET /services/:serviceId`** — Returns a single service by MongoDB `ObjectId` or `serviceId`.
  - `404` if no matching service is found
- **`GET /reasons`** — Returns all documents from the `reasons` ("Why Choose Us") collection.
- **`GET /howwework`** — Returns all documents from the `howwework` collection.
- **`GET /faq`** — Returns all documents from the `FAQ` collection.

---

### Testimonials

- **`GET /testimonials`** — Returns all testimonials from the `testimonials` collection.
- **`POST /testimonials`** — Creates a new testimonial.
  - **Request Body:**
    ```json
    {
      "clientName": "Jane Doe",
      "eventType": "Wedding",
      "rating": 5,
      "review": "Wonderful planning and execution!",
      "clientImage": "https://example.com/avatar.jpg",
      "eventDate": "2026-06-15"
    }
    ```
  - **Required fields:** `clientName`, `eventType`, `rating`, `review`
  - **Defaults stored:** `clientImage` (`""`), `eventDate` (`""`), `isApproved` (`true`), `createdAt` (ISO timestamp), `rating` cast to `Number`
  - **Response (`201`):**
    ```json
    {
      "success": true,
      "message": "Feedback submitted successfully",
      "insertedId": "<objectId>"
    }
    ```

---

### Event Requests

- **`GET /event-requests`** — Returns all submitted event requests.
- **`POST /event-requests`** — Submits a new event planning request.
  - **Request Body:**
    ```json
    {
      "fullName": "John Smith",
      "email": "john@example.com",
      "phone": "+1234567890",
      "eventType": "Corporate Gala",
      "services": ["Venue Selection", "Catering"],
      "eventDate": "2026-10-20",
      "guestCount": 150,
      "budget": "$10,000 - $15,000",
      "location": "Downtown Convention Center",
      "message": "Looking for full-service event coordination."
    }
    ```
  - **Required fields:** `fullName`, `email`, `phone`, `eventType`, `message`, and a non-empty `services` array
  - **Defaults stored:** `eventDate` (`null`), `guestCount` (`null` or `Number`), `budget` (`"Not Decided Yet"`), `location` (`""`), `status` (`"pending"`), `createdAt` (`Date`)
  - **Response (`201`):**
    ```json
    {
      "success": true,
      "message": "Your event request has been submitted successfully!",
      "insertedId": "<objectId>"
    }
    ```
- **`PATCH /event-requests/:id`** — Updates an existing event request by `ObjectId` (uses the same required-field validation and adds `updatedAt`).
  - `400` on invalid `id` or missing required fields
  - `404` if event request is not found
- **`DELETE /event-requests/:id`** — Deletes an event request by `ObjectId`.
  - `400` on invalid `id`
  - `404` if event request is not found

---

### Consultation Meetings

- **`GET /meetings`** — Returns consultation bookings sorted by `createdAt` descending (supports optional `email`, `status`, and `consultationTeam` query parameters).
- **`GET /meetings/booked-slots?date=YYYY-MM-DD&consultationTeam=...`** — Returns active (`pending` / `accepted`) booked time slots for that date and consultation team.
- **`POST /meetings`** — Books a consultation appointment (no payment required; starts with `status: "pending"`).
  - **Required fields:** `fullName`, `email`, `phone`, `consultationTeam` (`"Team Wedding Plan"`, `"Team Corporate Plan"`, or `"Team Special Plan"`), `date`, `time`
  - **Slot exclusivity:** Only one active (`pending` or `accepted`) appointment is allowed per `consultationTeam` + `date` + `time`. Duplicate slot requests return `409 Conflict` (`SLOT_UNAVAILABLE`).
- **`PATCH /meetings/:id/status`** — Admin review endpoint accepting `{ "status": "accepted" | "rejected" | "pending", "adminNote": "..." }`.
- **`DELETE /meetings/:id`** — Deletes a consultation booking by `ObjectId`.
  - `400` on invalid `id`
  - `404` if consultation booking is not found

---

### Admin

- **`GET /admin/customers`** — Aggregates registered Better Auth users (`user` collection) with `meetings` and `eventRequests`, returning `summary`, `bookedCustomers`, and `registeredOnlyUsers` (signed-up users with zero bookings).
- **`PATCH /event-requests/:id/status`** — Updates an event request status (`pending`, `accepted`, or `rejected`).

---

## Response Status Codes

| Code | Meaning |
| :--- | :--- |
| `200` | Request succeeded |
| `201` | Resource created successfully |
| `400` | Validation error or invalid MongoDB `ObjectId` |
| `404` | Requested resource not found |
| `409` | Time slot conflict (already booked for that team, date, and time) |
| `500` | Server or database error |
| `404` | Requested resource not found |
| `500` | Server or database error |