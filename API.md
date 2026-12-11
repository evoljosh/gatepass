# GatePass API

Base URL (local): `http://localhost:5000/api`
Send JSON. Protected routes need the header `Authorization: Bearer <token>`.
Every error looks like: `{ "message": "what went wrong" }`

Roles: `admin` and `customer`. Anyone who registers is a `customer`.

## Auth
| Method | Route | Access | Body | Returns |
|---|---|---|---|---|
| POST | /auth/register | public | `{ name, email, password }` | `{ token, user }` (201) |
| POST | /auth/login | public | `{ email, password }` | `{ token, user }` |
| GET | /auth/me | logged in | none | `{ user }` |

`user` = `{ id, name, email, role }`. Save `token` and `user.role` in the frontend.

## Events
| Method | Route | Access | Body |
|---|---|---|---|
| GET | /events | public | none |
| GET | /events/:id | public | none |
| POST | /events | admin | `{ title, description?, category?, venue, date, price, totalTickets }` |
| PUT | /events/:id | admin | any of the fields above |
| DELETE | /events/:id | admin | none |

`GET /events` query params (all optional):
`search` (title or venue), `category`, `minPrice`, `maxPrice`, `upcoming=true`,
`sort` (`date`, `-date`, `price`, `-price`), `page`, `limit`
Returns `{ events: [...], page, pages, total }`.

Categories: Concert, Sports, Conference, Festival, Theatre, Other.
An event has `availableTickets` (goes down when people book).

## Bookings (login required)
| Method | Route | Access | Body |
|---|---|---|---|
| POST | /bookings | customer | `{ eventId, quantity }` (1 to 10) |
| GET | /bookings/my | customer | none (returns an array) |
| GET | /bookings | admin | none, query `page`, `limit` -> `{ bookings, page, pages, total }` |
| GET | /bookings/:id | owner or admin | none |
| PUT | /bookings/:id | owner | `{ quantity }` |
| DELETE | /bookings/:id | owner or admin | none (tickets go back on sale) |

## Admin dashboard
| Method | Route | Access |
|---|---|---|
| GET | /stats | admin |

Returns `{ totalEvents, upcomingEvents, customers, totalBookings, ticketsSold, revenue, recentBookings }`.

## Status codes used
200 OK, 201 Created, 400 bad input, 401 not logged in, 403 wrong role, 404 not found, 409 duplicate, 500 server error.
