# Semester-project verification — 4 December 2026

## Verified

- Dependencies installed with Prisma 6.19.0, Next.js 16.4.6, React 19.3.0, and Auth.js 5 beta.32. Patched transitive dependencies are pinned through overrides; npm audit reported zero known vulnerabilities after installation.
- Production build and TypeScript passed with the final source.
- MongoDB Atlas connection, schema/index synchronisation, and idempotent seed succeeded in the separate campusfind_project database.
- Database verification found 24 reports, 24 tagged reports, four seed accounts across ADMIN/STAFF/USER roles, and bcrypt cost-12 password hashes for all four demo accounts. No hashes or secrets were printed.
- Final Playwright suite: **9 passed (1.6 minutes)** against Atlas. It covers public listing/pagination/404/proxy redirects; anonymous and cross-origin API rejection; registration/duplicate email/wrong password/callback/login/logout; report Server Actions/image upload/persistence/edit/delete; API CRUD and ownership denial; persistent saved items/clear filters; private claims and staff handover approval; admin safe APIs/messages/invalid uploads; all primary screens at 375/768/1280px.
- Mobile home and the generated ERD were visually inspected.
- New public GitHub repository: https://github.com/mueedmak/campusfind-g01-project
- Vercel deployment reached READY: https://campusfind-g01-project.vercel.app

## Verified deployment

After the Atlas network entry became Active, the deployed smoke test passed:

- Public /api/items: HTTP 200, 24 persisted reports.
- Anonymous /api/me: 401.
- Credentials login: /api/me returned HTTP 200 with USER role.
- USER /api/admin/users: 403.
- Logout: subsequent /api/me returned 401.
- Real browser sign-in and dedicated page checks passed for USER (/dashboard), STAFF (/staff), and ADMIN (/admin).

Public production URL: https://campusfind-g01-project.vercel.app

The documented development command also served home and /api/items with HTTP 200. The submission packager verified the archive and excluded private/generated files.

## Remaining group/external work

- Rotate the database credential shared in chat, then update local .env and the encrypted Vercel DATABASE_URL and redeploy; never commit credentials.
- Optional GitHub OAuth/AI integrations need real provider keys and live verification before claiming their bonuses.
- Each group member must understand, improve, and personally commit their actual semester-project work; inherited A3 contributions are identified honestly in README.
- Record the new 12–15 minute project demo with all three speakers; add its link or direct-upload status to README and regenerate the final archive.
- Confirm the documented MongoDB/Prisma Migrate discrepancy with the instructor. This project uses supported db push and an explicit schema-history explanation, not fabricated migrations.
