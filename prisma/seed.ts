import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";
import { initialItems } from "./seed-data";

const prisma = new PrismaClient();
async function main() {
  const accounts = [
    {
      name: "Campus Administrator",
      email: "admin@test.com",
      password: "Admin@123",
      role: "ADMIN" as const,
    },
    {
      name: "Campus Staff",
      email: "staff@test.com",
      password: "Staff@123",
      role: "STAFF" as const,
    },
    {
      name: "Demo Student",
      email: "user@test.com",
      password: "User@123",
      role: "USER" as const,
    },
    {
      name: "Another Student",
      email: "other@test.com",
      password: "Other@123",
      role: "USER" as const,
    },
  ];
  const users = [];
  for (const account of accounts) {
    const { password, ...data } = account;
    users.push(
      await prisma.user.upsert({
        where: { email: data.email },
        create: { ...data, passwordHash: await hash(password, 12) },
        update: {},
      }),
    );
  }
  const categories = await Promise.all(
    ["Accessories", "Bags", "Books", "Electronics", "Keys"].map((name) =>
      prisma.category.upsert({ where: { name }, create: { name }, update: {} }),
    ),
  );
  const tags = await Promise.all(
    ["Library", "Lecture halls", "Sports", "Cafeteria", "Parking"].map((name) =>
      prisma.tag.upsert({
        where: { name },
        create: { name, itemIds: [] },
        update: {},
      }),
    ),
  );
  const extra = [
    {
      title: "Orange pencil case",
      category: "Accessories",
      location: "Room C-204",
      image: "/items/wallet.svg",
    },
    {
      title: "Discrete mathematics textbook",
      category: "Books",
      location: "Library, second floor",
      image: "/items/book.svg",
    },
    {
      title: "Black USB-C cable",
      category: "Electronics",
      location: "Computing Block",
      image: "/items/charger.svg",
    },
    {
      title: "Small navy umbrella",
      category: "Accessories",
      location: "Main Cafeteria",
      image: "/items/sleeve.svg",
    },
    {
      title: "Canvas laptop backpack",
      category: "Bags",
      location: "Lecture Hall A",
      image: "/items/backpack.svg",
    },
    {
      title: "Green sports bottle",
      category: "Accessories",
      location: "Sports Complex",
      image: "/items/bottle.svg",
    },
    {
      title: "Locker key with red tag",
      category: "Keys",
      location: "Sports Complex",
      image: "/items/keys.svg",
    },
    {
      title: "Engineering drawing notebook",
      category: "Books",
      location: "Room C-204",
      image: "/items/notebook.svg",
    },
  ].map((item, index) => ({
    ...item,
    id: String(index + 17),
    status: index % 2 ? "Lost" : "Found",
    date: "2026-12-03",
    description: `${item.title}, reported near ${item.location}. Describe a distinguishing feature when contacting the campus team.`,
  }));
  const records = [...initialItems, ...extra];
  for (let index = 0; index < records.length; index++) {
    const item = records[index];
    const category = categories.find((c) => c.name === item.category)!;
    const id = `65000000000000000000${String(index + 1).padStart(4, "0")}`;
    const owner =
      index % 3 === 0 ? users[0] : index % 3 === 1 ? users[2] : users[3];
    await prisma.item.upsert({
      where: { id },
      create: {
        id,
        title: item.title,
        description: item.description,
        location: item.location,
        status: item.status === "Found" ? "FOUND" : "LOST",
        occurredAt: new Date(item.date + "T00:00:00Z"),
        image: item.image,
        owner: { connect: { id: owner.id } },
        category: { connect: { id: category.id } },
        tags: {
          connect: [
            { id: tags[index % tags.length].id },
            { id: tags[(index + 1) % tags.length].id },
          ],
        },
      },
      update: {},
    });
  }
  const foundId = "650000000000000000000001";
  await prisma.savedItem.upsert({
    where: { userId_itemId: { userId: users[2].id, itemId: foundId } },
    create: { userId: users[2].id, itemId: foundId },
    update: {},
  });
  await prisma.claim.upsert({
    where: { itemId_claimantId: { itemId: foundId, claimantId: users[2].id } },
    create: {
      itemId: foundId,
      claimantId: users[2].id,
      message:
        "My backpack has a small embroidered star inside the front pocket.",
    },
    update: {},
  });
  console.log(
    `Seed complete: ${records.length} reports, ${accounts.length} demo accounts, categories, tags, and an ownership claim.`,
  );
  console.log(
    "Use the test logins documented in README. Existing records were not reset.",
  );
}
main()
  .catch((error) => {
    console.error(
      "Seed failed:",
      error instanceof Error ? error.message : "Unknown error",
    );
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
