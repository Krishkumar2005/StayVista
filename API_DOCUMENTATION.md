# StayVista API Documentation

Base URL (local dev): `http://localhost:5000/api`

Every response follows the same envelope:

```json
{
  "success": true,
  "message": "Success",
  "data": { }
}
```

Errors look like this instead:

```json
{
  "success": false,
  "message": "Property not found",
  "details": null
}
```

---

## Health check

`GET /health`

Returns 200 if the API process is up. Doesn't check DB connectivity on purpose - use it for basic uptime pings.

---

## Properties

### `GET /properties`
List properties with search, filters, sorting and pagination, all combined into one query string.

| Query param     | Type   | Notes                                                          |
|-----------------|--------|-----------------------------------------------------------------|
| `search`        | string | Full-text search across name, city, description                |
| `city`          | string | Case-insensitive partial match                                  |
| `minPrice`      | number | Filters `pricePerNight >= minPrice`                              |
| `maxPrice`      | number | Filters `pricePerNight <= maxPrice`                              |
| `minRating`     | number | Filters `rating >= minRating`                                   |
| `propertyType`  | string | One of `apartment, villa, house, cottage, resort, farmhouse`     |
| `guests`        | number | Filters `maxGuests >= guests`                                    |
| `amenities`     | string | Comma-separated list, e.g. `wifi,pool` (property must have all)  |
| `sortBy`        | string | `pricePerNight`, `rating`, `createdAt` (default), `name`         |
| `order`         | string | `asc` or `desc` (default)                                        |
| `page`          | number | Default `1`                                                      |
| `limit`         | number | Default `9`, capped at `50`                                      |

**Response `data`:**
```json
{
  "properties": [ /* array of property objects */ ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 4,
    "totalResults": 32,
    "resultsPerPage": 9
  }
}
```

### `GET /properties/featured`
Returns up to 6 properties flagged `isFeatured: true`. Used by the homepage.

### `GET /properties/:id`
Returns a single property (with `owner` populated as `{ name, email }`). `404` if not found.

### `POST /properties`
Creates a new property. Body matches the `Property` model (see below). Used by the seed script / an internal admin flow.

### `PUT /properties/:id`
Updates a property. Partial updates supported.

### `DELETE /properties/:id`
Soft-deletes a property (`isActive: false`) so booking history referencing it stays intact.

**Property object shape:**
```json
{
  "_id": "…",
  "name": "Sea Breeze Villa",
  "description": "…",
  "images": ["https://…"],
  "location": { "city": "Goa", "state": "Goa", "country": "India", "address": "…" },
  "pricePerNight": 8500,
  "rating": 4.7,
  "reviewCount": 128,
  "amenities": ["wifi", "pool"],
  "propertyType": "villa",
  "maxGuests": 8,
  "bedrooms": 3,
  "bathrooms": 3,
  "owner": { "_id": "…", "name": "Rohan Mehta" },
  "isFeatured": true,
  "isActive": true
}
```

---

## Bookings

### `POST /bookings/quote`
Calculates a price quote **without** creating a booking - used by the frontend to show the total before the guest commits.

Body:
```json
{ "propertyId": "…", "checkIn": "2026-08-10", "checkOut": "2026-08-13" }
```

Response `data`:
```json
{
  "pricePerNight": 8500,
  "numberOfNights": 3,
  "bookingAmount": 25500,
  "commissionRate": 0.25,
  "platformCommission": 6375,
  "ownerEarning": 19125
}
```

### `POST /bookings`
Creates a confirmed booking. Validates dates, guest count against `maxGuests`, and checks for overlapping bookings on the same property before saving.

Body:
```json
{
  "propertyId": "…",
  "guestName": "Karan Verma",
  "guestEmail": "karan@example.com",
  "guestPhone": "9876500000",
  "checkIn": "2026-08-10",
  "checkOut": "2026-08-13",
  "numberOfGuests": 3
}
```

Possible errors: `400` (bad dates / too many guests / missing fields), `404` (property not found/inactive), `409` (dates already booked).

### `GET /bookings`
List bookings for the dashboard table.

| Query param        | Notes                                     |
|---------------------|--------------------------------------------|
| `status`            | `pending, confirmed, cancelled, completed` |
| `settlementStatus`  | `pending, settled`                         |
| `page`, `limit`     | Pagination, default `limit=10`, capped 100 |

### `GET /bookings/:id`
Single booking, with `property` and `owner` populated.

### `PATCH /bookings/:id/status`
Body: `{ "status": "completed" }`. Updates booking lifecycle status.

### `PATCH /bookings/:id/settle`
Marks a booking's owner payout as `settled` and stamps `settledAt`. Errors with `400` if already settled.

**Booking object shape:**
```json
{
  "_id": "…",
  "property": { "_id": "…", "name": "…" },
  "owner": { "_id": "…", "name": "…" },
  "guestName": "Karan Verma",
  "guestEmail": "karan@example.com",
  "checkIn": "2026-08-10T00:00:00.000Z",
  "checkOut": "2026-08-13T00:00:00.000Z",
  "numberOfGuests": 3,
  "numberOfNights": 3,
  "pricePerNight": 8500,
  "bookingAmount": 25500,
  "commissionRate": 0.25,
  "platformCommission": 6375,
  "ownerEarning": 19125,
  "status": "confirmed",
  "settlement": { "status": "pending", "settledAt": null }
}
```

---

## Content (CMS)

### `GET /content`
Returns every editable homepage section as one object: `{ hero, offers, reviews, faqs, footer }`.

### `GET /content/:key`
Returns just one section's `value`. `key` is one of `hero, offers, reviews, faqs, footer`.

### `PUT /content/:key`
Upserts a section - this is the endpoint the admin content editor calls, and it's how homepage copy gets updated without a code deploy.

Body:
```json
{ "value": { "title": "New headline", "subtitle": "…" } }
```

### `GET /content/weather/current?city=Mumbai`
Returns current weather for the homepage widget. Falls back to mocked data (`isMocked: true`) if `OPENWEATHER_API_KEY` isn't configured or the upstream call fails.

---

## Dashboard

### `GET /dashboard/stats`
All figures are computed live via MongoDB aggregation - there's no separate stats table to fall out of sync.

```json
{
  "totalBookings": 42,
  "totalRevenue": 312500,
  "platformEarnings": 84200,
  "ownerEarnings": 228300,
  "pendingSettlements": { "count": 9, "amount": 51200 },
  "bookingsByStatus": { "confirmed": 30, "completed": 8, "cancelled": 4 },
  "monthlyTrend": [
    { "_id": { "year": 2026, "month": 6 }, "revenue": 102300, "platformEarnings": 27800, "bookings": 14 }
  ]
}
```

---

## Commission business rule (reference)

| Booking amount           | Platform commission | Owner receives |
|---------------------------|----------------------|------------------|
| Below ₹25,000              | 30%                  | 70%              |
| ₹25,000 or above           | 25%                  | 75%              |

Implemented once in `server/src/services/commissionService.js` and reused by both the quote endpoint and the actual booking creation, so the number a guest sees pre-booking always matches what gets stored.

## Error status codes used across the API

| Code | Meaning                                              |
|------|-------------------------------------------------------|
| 400  | Bad input (validation, invalid dates, etc.)           |
| 404  | Resource not found                                     |
| 409  | Conflict (duplicate email, overlapping booking dates)  |
| 429  | Rate limit exceeded                                    |
| 500  | Unexpected server error                                |
