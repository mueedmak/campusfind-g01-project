# CampusFind — Full-stack Semester Project

CS4032 Web Programming · Fall 2026 · Topic **57: Campus Lost and Found** · Group **G01** · BCY-5C

| Member            | Roll number |
| ----------------- | ----------- |
| Abdul Mueed Malik | 22i-1622    |
| Nameer Khan       | 22i-1695    |
| Inshal Yousaf     | 22i-7439    |

CampusFind helps students report misplaced belongings, save useful reports, and submit private ownership claims. The original Assignment 3 interface now uses MongoDB Atlas through Prisma, real password-based authentication, persistent per-user records, and role-based server authorisation. Staff verify claims and administrators manage campus reports, user roles, and messages.

## Stack

Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Prisma **6.19**, MongoDB, Auth.js Credentials provider, bcryptjs, Zod, and Playwright. Prisma is pinned to the MongoDB-compatible v6 line. Auth.js encrypted JWT cookies are HTTP-only, SameSite=Lax, and Secure on HTTPS; protected operations check the current database user/role again.

## Setup

Use Node.js 20.9+ (tested with Node 24).

```sh
npm install
```

Copy `.env.example` to `.env` using your editor or your platform's copy command, then generate a private secret:

```sh
npm run setup:env
```

Set `DATABASE_URL` to a MongoDB Atlas URI with a new database name, such as `campusfind_project`. The database needs replica-set support. Add your machine's IP in Atlas Network Access, and use a database user with read/write access. Never commit the URI or password.

```sh
npx prisma db push
npx prisma db seed
npm run dev
```

Open **http://localhost:3001**. This project uses port 3001 to coexist with Assignment 3. For production:

```sh
npm run build
npm start
```

**Brief discrepancy:** the brief specifies MongoDB but also requests `npx prisma migrate dev` and SQL migration files. Prisma 6 does not support Prisma Migrate for MongoDB. Use `db push` as above. `prisma/migrations/README.md` explains this, and its dated schema snapshot records the initial structure; it is not a fake executable migration. Source: [Prisma MongoDB documentation](https://www.prisma.io/docs/orm/v6/overview/databases/mongodb). Confirm this exception with the instructor.

### Optional local database

Without Atlas, keep the default local URI from `.env.example` and run `npm run db:local` in a separate terminal. It downloads MongoDB to `.local/mongo-binaries` and starts a persistent, isolated replica set on port 27018. Leave that terminal running, then run db push and seed in another terminal. It does not use or reset another MongoDB installation. This is a development helper, not a production deployment method.

The project npm cache is on A: inside `.local` because the development machine's C: drive was full. `.local`, caches, database binaries, dependencies, and build outputs are excluded from Git and the submission archive.

## Seed test logins

Use these **application** accounts after seeding. They are not Atlas credentials.

| Role        | Email          | Password  | Access                                               |
| ----------- | -------------- | --------- | ---------------------------------------------------- |
| ADMIN       | admin@test.com | Admin@123 | All reports, roles, messages, claims, audit overview |
| STAFF       | staff@test.com | Staff@123 | Own reports plus campus claim-review desk            |
| USER        | user@test.com  | User@123  | Own reports, saved items, and claims                 |
| Second USER | other@test.com | Other@123 | Separate account for ownership/IDOR demonstrations   |

Passwords are bcrypt hashes in MongoDB. Seed creates 24 reports, categories, tags, a saved item, and an initial claim. It is idempotent and does not reset existing users or overwrite edited reports. These demo accounts are for grading; a real deployment should replace them and remove published test credentials.

## Routes and permissions

| Route                                         | Access / purpose                                                       |
| --------------------------------------------- | ---------------------------------------------------------------------- |
| `/`, `/items`, `/items/[id]`                  | Public home, paginated searchable board, public item details           |
| `/about`, `/contact`                          | Public instructions and persisted contact form                         |
| `/login`, `/register`                         | Signed-out login/registration; signed-in members redirect to dashboard |
| `/report`                                     | Signed-in report creation and optional image upload                    |
| `/saved`                                      | Current member's persisted saved items                                 |
| `/dashboard`                                  | Current member's own reports and delete forms                          |
| `/dashboard/reports/[id]`                     | Owner or ADMIN management view                                         |
| `/dashboard/reports/[id]/edit`                | Owner or ADMIN edit form                                               |
| `/dashboard/claims`, `/dashboard/claims/[id]` | Own claims; STAFF/ADMIN may inspect review details                     |
| `/dashboard/matches`                          | Signed-in optional AI-assisted matching                                |
| `/staff`                                      | STAFF or ADMIN claim review and verified handover                      |
| `/admin`, `/admin/users`, `/admin/messages`   | ADMIN-only overview, roles, and contact inbox                          |
| `/forbidden`                                  | Friendly access-restricted page                                        |

Public reports are intentionally visible to everyone. Ownership evidence and management pages are private. Changing another user's ID in a management or claim URL does not grant access. API methods, paths, authentication, request bodies, and responses are documented in **[docs/API.md](docs/API.md)**.

## Database and architecture

See **[docs/erd.png](docs/erd.png)** and `prisma/schema.prisma`. Models: User, Category, Item, Tag, SavedItem, Claim, ContactMessage, Image, AuditLog, Account, and RateLimit. User → Item and Category → Item are one-to-many. Item ↔ Tag is a MongoDB many-to-many array relation; SavedItem is also the explicit User ↔ Item join model.

`src/lib/prisma.ts` supplies one shared client. Server Components query the database directly. `src/proxy.ts` performs early signed-cookie navigation checks; each protected page, Route Handler, and Server Action independently rechecks the active database user and role. Creation, update, deletion, claim review, role management, and contact forms use Server Actions with useActionState pending/error feedback. Public APIs use explicit Prisma select clauses and never return password hashes. Mutations validate input, enforce ownership, reject cross-origin requests, and use consistent error responses. Main data routes have loading/error boundaries.

Claims cannot be submitted for one's own or returned reports. Only STAFF/ADMIN can review; reviewers cannot approve their own claims. An approved claim marks the item RETURNED, rejects competing pending claims, and writes an audit entry in a transaction. Admin role changes are audited, and admins cannot change their own role. Members should sign out/in after promotions to refresh the proxy's signed navigation role; current database permissions are always enforced independently.

## Bonus features and configuration

- **Third role:** STAFF has its own `/staff` page and claim-review permissions.
- **Image upload:** PNG/JPEG/WebP up to 2 MB, MIME/signature validation, stored in MongoDB, served through `/api/images/[id]`.
- **Hosted deployment:** Atlas is supported; deployment URL is recorded below once verified.
- **GitHub OAuth:** implemented but optional. Create a GitHub OAuth App, set callback `<AUTH_URL>/api/auth/callback/github`, and add AUTH_GITHUB_ID / AUTH_GITHUB_SECRET. The button is shown only when configured. Existing password accounts are not silently linked by email.
- **Vercel AI SDK:** smart matching over current found reports. Add OPENAI_API_KEY and optionally OPENAI_MODEL. Without a key, the page explains setup and the API returns 503; normal search still works. This integration requires provider usage/billing. AI suggestions never establish ownership.

Only demonstrate and claim configured, verified bonuses. OAuth and AI are not claimed as verified without working keys. The bonus cap in the brief is +10 even though listed options total more.

## Verification

```sh
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser suite covers registration/duplicate email/wrong password, callback redirects, logout, anonymous API rejection, API CRUD, persistence across refresh, image uploads and invalid files, ownership and role denial, saved filters, staff claim approval, admin APIs/messages, and responsive layouts at 375/768/1280px. Tests require the configured database and seeded accounts; run them against a project test database because they create demo records. PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH can point to an existing browser binary. Node cache/TEMP can be placed on A: when C: is full.

## Contribution record

| Member            | Verified work / project status                                                                                                                                   |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Abdul Mueed Malik | Directed initial frontend and full-stack implementation/integration with disclosed Codex assistance; must review and explain the semester-project code           |
| Nameer Khan       | Assignment 3 Clear filters improvement and browser regression tests are inherited; new full-stack contributions/review must be completed and recorded accurately |
| Inshal Yousaf     | Assignment 3 character-count/accessibility improvement is inherited; new full-stack contributions/review must be completed and recorded accurately               |

Do not treat earlier frontend commits as proof of new full-stack work. Update the table to reflect each member's actual project changes and commits before submission.

## Links and submission

- Semester-project repository: https://github.com/mueedmak/campusfind-g01-project (public).
- Semester-project live deployment: https://campusfind-g01-project.vercel.app (public; live database and authentication checks passed).
- Semester-project video: pending recording (12–15 minutes, all three members speak). The old A3 video is not the project demo.

See `docs/DEMO-AND-SUBMISSION.md`. Deadline in supplied brief: **6 December 2026, 11:59 PM**. Archive: `Project_G01_22i-1622_22i-1695_22i-7439.zip`. Run `npm run package` after final edits; the packager excludes node_modules, .next, .env, .git, local database files, and browser artifacts while including `.env.example` and ERD/API docs.

## AI disclosure

OpenAI Codex assisted with adapting the existing frontend, implementing backend/authentication/authorisation, original SVG assets, documentation, and automated verification. Every member must independently understand and explain the code they present. No SaaS starter, pre-built authentication app, or ready-made full-stack boilerplate was used; the project extends the group's Assignment 3 source using libraries.
