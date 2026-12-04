import "dotenv/config";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
  const users = await prisma.user.findMany({
    where: {
      email: {
        in: [
          "admin@test.com",
          "staff@test.com",
          "user@test.com",
          "other@test.com",
        ],
      },
    },
    select: { role: true, passwordHash: true },
  });
  const reports = await prisma.item.count();
  const tagged = await prisma.item.count({
    where: { tagIds: { isEmpty: false } },
  });
  console.log(
    JSON.stringify({
      seedAccounts: users.length,
      roles: [...new Set(users.map((u) => u.role))],
      allDemoPasswordsHashed: users.every(
        (u) =>
          u.passwordHash.startsWith("$2b$12$") && u.passwordHash.length === 60,
      ),
      reports,
      taggedReports: tagged,
    }),
  );
}
main()
  .catch(() => {
    console.error(
      "Database verification failed. Check the private connection settings.",
    );
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
