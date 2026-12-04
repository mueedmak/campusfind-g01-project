# Semester-project demo and submission

Record a new **12–15 minute MP4 at 720p or higher**. All three members must speak. Use the supplied order; old Assignment 3 footage alone does not demonstrate this full-stack project.

## Preparation

- Start the app with npm run dev; open http://localhost:3001. Keep a private/incognito browser window for signed-out tests.
- Prepare the seeded USER, second USER, STAFF, and ADMIN application logins from README.
- Open the editor, Git history, API docs, Prisma schema, src/auth.ts, src/proxy.ts, src/app/actions.ts, and an API Route Handler.
- Open Prisma Studio using npm run db:studio. Show a hashed application password, never the Atlas URI, database password, AUTH_SECRET, API keys, cookies, or tokens.
- Open Postman/Thunder Client with an unauthenticated GET /api/me request.
- Use an isolated test report for edits, deletion, and handover so the prepared seed examples remain usable.

## Demo order and approximate timing

1. **Introduction (1 minute).** G01, names/roll numbers, topic 57, USER/STAFF/ADMIN responsibilities, and each member's actual work. Disclose AI assistance consistently with README.
2. **Authentication (2–3 minutes).** Register a new account, show a duplicate email error, wrong-password error, successful login, and logout. Open /dashboard/claims while signed out and show /login?callbackUrl=... followed by return to the requested page after login.
3. **User then admin features (3–4 minutes).** Create a report, attach an image, refresh to demonstrate persistence, edit and delete an owned report. Save an item, refresh Saved items, and clear filters. Submit a claim from a different account. Show admin report management and role management. Show STAFF's dedicated handover desk and review a verified claim; the item becomes RETURNED. Do not review a claim under the claimant's account.
4. **Authorisation tests (2 minutes).** A USER opens /admin and reaches the access-restricted page. Copy another user's management URL /dashboard/reports/<id>/edit and demonstrate denial. Try another user's private claim URL/API. In Postman show GET /api/me without a session returning 401, and if using a USER cookie show GET /api/admin/users returning 403. Public /items/<id> is intentionally visible and is not an ownership test.
5. **Code walkthrough (4–5 minutes).** Each member explains code they understand: Prisma's User role field, User→Item, Item↔Tag/SavedItem relations, shared client, one Route Handler's validation/session/role/ownership checks, at least one create/update/delete Server Action, useActionState feedback, Credentials login/hash verification, JWT session configuration, and proxy matcher/callback redirects. Explain that proxy is only the first check. Show loading/error boundaries and explain the documented MongoDB db push exception.
6. **Database (1 minute).** Show persisted reports/users in Prisma Studio, identify bcrypt hashes rather than plaintext, then finish with the working Vercel URL if verified.

## Before submission

- Replace pending contribution entries with actual work and each person's own commits; each member must explain their portion.
- Complete README repository/live/video links. Optional OAuth/AI bonuses may only be claimed if actually configured and demonstrated.
- For a direct portal video upload, no Drive link is required; note that in README. For Drive use Anyone with the link, Viewer, and test signed out. Unlisted YouTube is allowed.
- Run npm run build and the documented tests against a test database.
- Run npm run package. Check Project_G01_22i-1622_22i-1695_22i-7439.zip contains full source, prisma schema/seed/schema-history explanation, .env.example, docs/erd.png, API documentation, and README.
- Exclude node_modules, .next, .env, .git, local MongoDB binaries/data, and testing artifacts. Never include real credentials.
- Leader submits once, before **6 December 2026 at 11:59 PM**.

## Brief discrepancy requiring instructor awareness

The supplied document simultaneously requests MongoDB and Prisma SQL migrations/migrate dev. Prisma 6's MongoDB connector supports db push, not Prisma Migrate. The repository includes a real schema snapshot/history explanation and setup commands appropriate to MongoDB, rather than fabricated SQL migrations. Confirm the instructor accepts this documented exception.
