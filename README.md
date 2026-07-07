# StayVista - Property Booking Platform

A full-stack property booking assignment built around one core idea: **the booking/commission math has to be right, the content has to be editable by non-developers, and the dashboard has to always show the truth.** Everything else in this README explains how those three things are actually implemented.

Think of it as a small Airbnb-style platform: guests browse and book stays, owners get paid their share automatically, and the platform keeps a 25-30% commission depending on the booking size.

---

## Tech stack

| Layer     | Choice                                                             |
|-----------|----------------------------------------------------------------------|
| Frontend  | React 18 (Vite), React Router, Tailwind CSS (CSS framework)          |
| Backend   | Node.js + Express                                                    |
| Database  | MongoDB + Mongoose                                                    |
| Security  | Helmet, CORS, express-mongo-sanitize, express-rate-limit             |

No heavy frontend framework (Tailwind/MUI/etc) on purpose - the assignment is being evaluated on architecture and business logic, not on how many component libraries I can wire up. Plain CSS also made it much easier to build a design that doesn't look like a template.

---

## Project structure

```
stayvista/
├── server/                     # Express API
│   ├── src/
│   │   ├── config/db.js         # Mongoose connection
│   │   ├── models/               # Property, Booking, Owner, SiteContent
│   │   ├── controllers/          # Request handlers, one file per resource
│   │   ├── routes/                # Express routers, one file per resource
│   │   ├── middleware/            # errorHandler, notFound
│   │   ├── services/              # commissionService, weatherService
│   │   ├── utils/                  # ApiError, ApiResponse, asyncHandler
│   │   ├── seed/seed.js            # Sample data loader
│   │   └── app.js                  # Express app (middleware + routes)
│   └── server.js                    # Entry point (connects DB, starts server)
│
├── client/                      # React SPA
│   └── src/
│       ├── api/                  # One file per resource, all axios calls live here
│       ├── components/            # Reusable, presentational pieces
│       ├── pages/                  # Route-level views
│       └── styles/                  # One CSS file per component/page
│
├── README.md
└── API_DOCUMENTATION.md
```

**Why this layout:** controllers only talk to models and services, services hold the business rules (commission math, weather fallback), and routes just wire URLs to controllers. That separation is what makes the commission logic in particular trivial to unit test and impossible to accidentally duplicate - it exists in exactly one file (`commissionService.js`).

---

## Functional requirements → where they live

| Requirement                                   | Implementation                                                                 |
|------------------------------------------------|---------------------------------------------------------------------------------|
| Hero banner, offers, reviews, FAQs, footer editable without code changes | `SiteContent` model + `/api/content/:key` (GET/PUT) + `/admin/content` page in the client. Homepage fetches this on load. |
| Current weather                                | `weatherService.js` - live via OpenWeather if `OPENWEATHER_API_KEY` is set, otherwise a labelled fallback so the homepage never breaks. |
| Search / filter / sort / pagination             | Single `GET /api/properties` endpoint, all combined (see API docs).            |
| Booking with auto-calculated amount              | `POST /api/bookings/quote` (preview) and `POST /api/bookings` (creates it), both call `commissionService.calculateBookingSplit`. |
| Commission rule (30% below ₹25k, 25% at/above)   | `server/src/services/commissionService.js` - one function, unit-testable, used everywhere money is calculated. |
| Booking status & settlement tracking              | `Booking.status` (`pending/confirmed/cancelled/completed`) and `Booking.settlement.status` (`pending/settled`) are separate fields, since a completed stay and a paid-out owner are two different events. |
| Dashboard stats always current                     | `GET /api/dashboard/stats` computes everything with a live MongoDB aggregation - there's no cached stats table to go stale. |

---

## Setup instructions

### Prerequisites
- Node.js 18+
- A MongoDB instance - either local (`mongodb://127.0.0.1:27017`) or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### 1. Backend

```bash
cd server
cp .env.example .env
# open .env and set MONGO_URI (and JWT_SECRET to any random string)
npm install
npm run seed     # loads sample owners, properties, bookings and homepage content
npm run dev       # starts on http://localhost:5000
```

### 2. Frontend

```bash
cd client
cp .env.example .env   # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev              # starts on http://localhost:5173
```

Open `http://localhost:5173`. The Vite dev server also proxies `/api` to port 5000, so the `.env` step above is really only needed for a production build.

### 3. Try it out
1. Home page → featured properties, offers, reviews, FAQs all load from the DB.
2. `/properties` → search "Goa", filter by price, sort by rating, page through results.
3. Click a property → "Book this stay" → pick dates → see the live total (with commission breakdown) → confirm.
4. `/dashboard` → see totals update immediately, change a booking's status, mark a settlement as paid.
5. `/admin/content` → edit the hero headline JSON, save, refresh the homepage - no code touched.

---

## Database design notes

- **Property** and **Booking** are separate collections linked by `ObjectId` - a booking snapshots `pricePerNight`, `bookingAmount`, `commissionRate` etc *at the time of booking*, so changing a property's price later never rewrites booking history.
- **Owner** is deliberately minimal (no auth) since the assignment's business rules are about the booking/commission split, not a full multi-tenant auth system. It's an easy seam to extend later.
- **SiteContent** uses a `{ key, value: Mixed }` shape instead of a rigid schema per section - that flexibility is exactly what "no code changes for content updates" requires.
- Indexes: text index on `Property` (`name`, `location.city`, `description`) for search, compound index on `(city, pricePerNight)` for the common filter+sort combo, and indexes on `Booking.status` / `Booking.settlement.status` since the dashboard queries filter on those constantly.
- Double-booking is prevented at the query level in `bookingController.createBooking` (an overlap check against existing `pending`/`confirmed` bookings for the same property), not just in the UI.

---

## Error handling & security

- Every controller is wrapped in `asyncHandler` so nothing throws an unhandled promise rejection; all errors funnel into one `errorHandler` middleware that normalizes Mongoose validation errors, cast errors, and duplicate-key errors into consistent JSON.
- `helmet`, `cors` (locked to `CLIENT_URL`), `express-mongo-sanitize` (blocks NoSQL injection via `$`/`.` in input) and a rate limiter (300 req / 15 min) are all applied at the app level, not per-route, so nothing gets missed by accident.
- Input validation happens both in Mongoose schemas (required fields, enums, min/max) and again in controllers for things schemas can't express (date logic, guest-count-vs-maxGuests, booking overlap).

---

## What I'd add with more time

- Real authentication (JWT) for the admin/dashboard routes - right now they're open, which is fine for a graded assignment but not for production.
- A proper form-based CMS editor instead of raw JSON textareas in `/admin/content`.
- Image upload instead of image URLs (currently properties just store Unsplash URLs).
- Automated tests (Jest for `commissionService`, Supertest for the booking endpoints) - the logic is written to be easy to test, I just ran out of time to wire up the actual test files.

---

## License

Built as a personal assignment submission. Free to reference for learning purposes.
