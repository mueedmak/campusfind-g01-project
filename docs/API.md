# CampusFind API reference

Base URL locally: `http://localhost:3001`. Authentication uses Auth.js encrypted JWT session cookies (`HttpOnly`, `SameSite=Lax`, `Secure` on HTTPS). Log in through the browser, or use the Auth.js credentials/CSRF endpoints in an API client. Never copy cookies into the repository.

All errors have the shape `{ "error": "Readable message" }`. Invalid input returns 400; unauthenticated requests 401; insufficient permissions 403; missing records 404; duplicate unique records may return 409; throttling returns 429; unavailable optional AI returns 503; unexpected server failures return 500 without traces.

The public board intentionally exposes public report details. Owner-only management pages, mutations, saved lists, and claim details enforce ownership. Seeing a public report is not the same as accessing its owner's private management page or ownership evidence.

| Method    | Path                      | Authentication / role                       | Request body / query                                                  | Success                                                              |
| --------- | ------------------------- | ------------------------------------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------- |
| POST      | `/api/register`           | Public, rate limited                        | `{name,email,password}`; role is always USER                          | 201 `{user:{id,name,email,role}}`                                    |
| GET/POST  | `/api/auth/[...nextauth]` | Auth.js protocol                            | Credentials/CSRF/session/signout/OAuth protocol                       | Auth.js response/redirect                                            |
| GET       | `/api/me`                 | Any signed-in active account                | None                                                                  | 200 `{user}` safe fields                                             |
| GET       | `/api/categories`         | Public                                      | None                                                                  | 200 `{categories:[{id,name}]}`                                       |
| GET       | `/api/items`              | Public                                      | `q`, `status=LOST                                                     | FOUND                                                                | RETURNED`, `category=<id>`, `sort=newest | name`, `page=1`; page size 12 | 200 `{items,total,page,pages}` |
| POST      | `/api/items`              | USER / STAFF / ADMIN                        | Report body below                                                     | 201 `{item}`                                                         |
| GET       | `/api/items/:id`          | Public                                      | None                                                                  | 200 `{item}`                                                         |
| PATCH/PUT | `/api/items/:id`          | Owner or ADMIN                              | Complete validated report body                                        | 200 `{item}`                                                         |
| DELETE    | `/api/items/:id`          | Owner or ADMIN                              | None                                                                  | 200 `{message}`; removes dependent saves/claims and disconnects tags |
| GET       | `/api/saved`              | Any signed-in active account                | None                                                                  | 200 `{items}` belonging to current account's saved list              |
| POST      | `/api/saved/:itemId`      | Any signed-in active account                | None                                                                  | 201 `{saved:true}`; idempotent                                       |
| DELETE    | `/api/saved/:itemId`      | Any signed-in active account                | None                                                                  | 200 `{saved:false}`                                                  |
| GET       | `/api/claims`             | USER: own claims; STAFF/ADMIN: review queue | None                                                                  | 200 `{claims}`                                                       |
| POST      | `/api/claims`             | Any signed-in active account                | `{itemId,message}`; 20–1500 chars; no own/returned reports            | 201 `{claim}`                                                        |
| GET       | `/api/claims/:id`         | Claimant or STAFF/ADMIN                     | None                                                                  | 200 `{claim}`                                                        |
| PATCH     | `/api/claims/:id`         | STAFF / ADMIN                               | `{status:"APPROVED"                                                   | "REJECTED",reviewNote}`; 5–500 chars                                 | 200 `{claim}`                            |
| GET       | `/api/admin/users`        | ADMIN                                       | None                                                                  | 200 `{users}`; no password hashes                                    |
| PATCH     | `/api/admin/users/:id`    | ADMIN                                       | `{role:"USER"                                                         | "STAFF"                                                              | "ADMIN"}`; cannot change own role        | 200 `{user}`                  |
| GET       | `/api/admin/stats`        | ADMIN                                       | None                                                                  | 200 `{users,reports,pendingClaims,returned}`                         |
| POST      | `/api/contact`            | Public, rate limited                        | `{name,email,message}`; message 20–2000 chars                         | 201 `{message,id}`                                                   |
| POST      | `/api/upload`             | Any signed-in active account, rate limited  | Multipart `file`, PNG/JPEG/WebP, max 2 MB; MIME and signature checked | 201 `{url:"/api/images/<id>"}`                                       |
| GET       | `/api/images/:id`         | Public                                      | None                                                                  | 200 binary image with safe MIME and immutable caching                |
| POST      | `/api/matches`            | Any signed-in active account, rate limited  | `{query}` 10–500 chars; requires OPENAI_API_KEY                       | 200 `{matches:[{id,title,reason}]}`                                  |

## Report body

```json
{
  "title": "Green notebook",
  "description": "A green notebook with a star on the inside cover.",
  "location": "Main Library",
  "status": "FOUND",
  "categoryId": "<MongoDB category ObjectId>",
  "date": "2026-12-03",
  "image": "/items/book.svg",
  "tagIds": []
}
```

Titles: 4–120 characters. Description: 20–2000 trimmed characters. Location: 2–120. Date: valid ISO date, not in the future. Category/tag IDs must exist; at most five tags. Image must be a provided illustration or the current editor's upload. An existing image may remain attached during an admin edit.

## Authorisation checks to demonstrate in Postman

1. Without cookies, `GET /api/me`, `GET /api/admin/users`, or `POST /api/items` returns 401.
2. With a USER session, `GET /api/admin/users` returns 403.
3. Create a report as one user. PATCH/DELETE it using a different USER session: 403.
4. Read someone else's private claim with a USER session: 403.
5. Upload a text file renamed `.png`: 400.
6. Invalid report data: 400. Unknown valid ObjectId: 404.
7. Same-origin mutation checks reject mismatched Origin headers with 403. Server Actions additionally use Next.js's origin/host protections.

Role changes are enforced from the database on each protected operation. A promoted user should sign out/in to refresh the proxy's signed navigation role. Demoted users cannot retain permissions through an old JWT because every protected handler/action/page rechecks the current database role.
