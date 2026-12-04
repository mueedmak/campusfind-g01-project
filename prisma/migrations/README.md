# MongoDB schema history

The supplied brief requires MongoDB and also lists `prisma migrate dev` and SQL migration files. Prisma 6's MongoDB connector does **not** support Prisma Migrate. Do not run `prisma migrate dev` for this datasource.

Use `npx prisma db push` to synchronise collection indexes and `npx prisma db seed` for seed data. The tracked `schema.prisma`, this directory's dated schema snapshot, and the idempotent seed record the initial database structure. They are documentation, not executable SQL migrations, and do not pretend to be generated Prisma migrations.

MongoDB must support transactions through a replica set. MongoDB Atlas meets this requirement; `npm run db:local` starts an isolated local replica set for development.

Reference: https://www.prisma.io/docs/orm/v6/overview/databases/mongodb
