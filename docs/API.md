# API Reference

Base URL: `http://localhost:5000/api`

All responses share one shape:

```jsonc
// success
{ "success": true, "data": { ... }, "message": "optional" }
// success, paginated list
{ "success": true, "data": [ ... ], "meta": { "page": 1, "limit": 10, "total": 42, "totalPages": 5, "sortBy": "name", "order": "asc" } }
// error
{ "success": false, "message": "Please fix the highlighted fields", "errors": { "email": "Enter a valid email address" } }
```

Authenticated routes need `Authorization: Bearer <token>` (the token is returned by login and sign-up).

## List query parameters

Every list endpoint accepts:

| Param    | Example        | Notes                                             |
| -------- | -------------- | ------------------------------------------------- |
| `sortBy` | `name`         | Must be one of the endpoint's sortable fields     |
| `order`  | `asc` / `desc` | Default `asc`                                     |
| `page`   | `2`            | 1-based                                           |
| `limit`  | `10`           | Max 100                                           |

Text filters are case-insensitive partial matches (`ILIKE '%value%'`).

---

## Auth

| Method | Endpoint          | Auth | Body                                         | Description                            |
| ------ | ----------------- | ---- | -------------------------------------------- | -------------------------------------- |
| POST   | `/auth/signup`    | —    | `name, email, address, password`             | Register a **normal user**             |
| POST   | `/auth/login`     | —    | `email, password`                            | Returns `{ token, user }`              |
| GET    | `/auth/me`        | Any  | —                                            | Current user                           |
| PATCH  | `/auth/password`  | Any  | `currentPassword, newPassword`               | Change own password                    |

Login and sign-up are rate-limited (50 requests / 15 min per IP).

## Admin — role `ADMIN`

| Method | Endpoint                   | Description |
| ------ | -------------------------- | ----------- |
| GET    | `/admin/stats`             | Totals: users, stores, ratings (+ users by role, average rating) |
| GET    | `/admin/users`             | Filters: `name, email, address, role` · Sort: `name, email, address, role, rating, createdAt` |
| GET    | `/admin/users/:id`         | Details; for store owners also `store_name` and `rating` |
| POST   | `/admin/users`             | Body: `name, email, address, password, role` (`ADMIN` \| `USER` \| `OWNER`) |
| GET    | `/admin/stores`            | Filters: `name, email, address` · Sort: `name, email, address, owner, rating, ratingCount` |
| POST   | `/admin/stores`            | Body: `name, email, address, ownerId?` |
| GET    | `/admin/owners/available`  | Store owners who don't have a store yet |

## Normal user — role `USER`

| Method | Endpoint               | Description |
| ------ | ---------------------- | ----------- |
| GET    | `/stores`              | Filters: `name, address` · Sort: `name, address, rating, myRating`. Each store includes `rating` (average), `rating_count` and `my_rating` |
| PUT    | `/stores/:id/rating`   | Body: `{ "rating": 1-5 }`. Creates or updates your rating (201 on create, 200 on update) |

## Store owner — role `OWNER`

| Method | Endpoint            | Description |
| ------ | ------------------- | ----------- |
| GET    | `/owner/dashboard`  | Store info, average rating, rating distribution and the list of users who rated. Sort: `name, email, rating, updatedAt` |

## Status codes

| Code | Meaning |
| ---- | ------- |
| 400  | Validation failed (`errors` has per-field messages) |
| 401  | Missing / invalid / expired token, or wrong credentials |
| 403  | Logged in, but wrong role |
| 404  | Resource not found |
| 409  | Duplicate email, or owner already has a store |
| 429  | Too many login / sign-up attempts |
