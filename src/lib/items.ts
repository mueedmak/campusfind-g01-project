import "server-only";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { itemSchema, objectId } from "./validation";
import { AppError } from "./errors";
import type { Role } from "@prisma/client";
export const itemSelect = {
  id: true,
  title: true,
  description: true,
  location: true,
  status: true,
  occurredAt: true,
  image: true,
  ownerId: true,
  categoryId: true,
  createdAt: true,
  updatedAt: true,
  category: { select: { id: true, name: true } },
  tags: { select: { id: true, name: true } },
} satisfies Prisma.ItemSelect;
export type PublicItem = Prisma.ItemGetPayload<{ select: typeof itemSelect }>;
export function serializeItem(item: PublicItem) {
  return {
    ...item,
    occurredAt: item.occurredAt.toISOString(),
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
    date: item.occurredAt.toISOString().slice(0, 10),
  };
}
export type ItemView = ReturnType<typeof serializeItem>;
export async function findItems(params: URLSearchParams, ownerId?: string) {
  const querySchema = z.object({
    q: z.string().trim().max(120).default(""),
    status: z.enum(["LOST", "FOUND", "RETURNED"]).optional(),
    category: objectId.optional(),
    sort: z.enum(["newest", "name"]).default("newest"),
    page: z.coerce.number().int().min(1).max(10000).default(1),
  });
  const input = Object.fromEntries(
    [...params.entries()].filter(([, value]) => value !== ""),
  );
  const { q, status, category, page } = querySchema.parse(input);
  const where: Prisma.ItemWhereInput = {
    ...(ownerId ? { ownerId } : {}),
    ...(status && ["LOST", "FOUND", "RETURNED"].includes(status)
      ? { status: status as "LOST" | "FOUND" | "RETURNED" }
      : {}),
    ...(category && objectId.safeParse(category).success
      ? { categoryId: category }
      : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { description: { contains: q, mode: "insensitive" } },
            { location: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [items, total] = await Promise.all([
    prisma.item.findMany({
      where,
      select: itemSelect,
      orderBy:
        params.get("sort") === "name"
          ? { title: "asc" }
          : { createdAt: "desc" },
      skip: (page - 1) * 12,
      take: 12,
    }),
    prisma.item.count({ where }),
  ]);
  return {
    items: items.map(serializeItem),
    total,
    page,
    pages: Math.ceil(total / 12),
  };
}
type Actor = { id: string; role: Role };
async function validateRelations(
  data: ReturnType<typeof itemSchema.parse>,
  userId: string,
) {
  if (!(await prisma.category.findUnique({ where: { id: data.categoryId } })))
    throw new AppError(400, "Choose a valid category.");
  if (
    data.tagIds.length &&
    (await prisma.tag.count({ where: { id: { in: data.tagIds } } })) !==
      new Set(data.tagIds).size
  )
    throw new AppError(400, "Choose valid tags.");
  const imageId = data.image.startsWith("/api/images/")
    ? data.image.split("/").pop()
    : null;
  if (
    imageId &&
    !(await prisma.image.findFirst({
      where: { id: imageId, ownerId: userId },
      select: { id: true },
    }))
  )
    throw new AppError(403, "You may only attach your own uploaded images.");
}
export async function createItem(input: unknown, actor: Actor) {
  const data = itemSchema.parse(input);
  await validateRelations(data, actor.id);
  return prisma.item.create({
    data: {
      title: data.title,
      description: data.description,
      location: data.location,
      status: data.status,
      occurredAt: new Date(data.date + "T00:00:00Z"),
      image: data.image,
      owner: { connect: { id: actor.id } },
      category: { connect: { id: data.categoryId } },
      tags: { connect: data.tagIds.map((id) => ({ id })) },
    },
    select: itemSelect,
  });
}
export async function ownedItem(id: string, actor: Actor) {
  objectId.parse(id);
  const item = await prisma.item.findUnique({
    where: { id },
    select: itemSelect,
  });
  if (!item) throw new AppError(404, "Report not found.");
  if (item.ownerId !== actor.id && actor.role !== "ADMIN")
    throw new AppError(403, "You may only manage your own reports.");
  return item;
}
export async function updateItem(id: string, input: unknown, actor: Actor) {
  const existing = await ownedItem(id, actor);
  const data = itemSchema.parse(input);
  // Existing images can remain attached during admin edits; new uploads must belong to the editor.
  await validateRelations(
    {
      ...data,
      image: data.image === existing.image ? "/items/backpack.svg" : data.image,
    },
    actor.id,
  );
  return prisma.item.update({
    where: { id },
    data: {
      title: data.title,
      description: data.description,
      location: data.location,
      status: data.status,
      occurredAt: new Date(data.date + "T00:00:00Z"),
      image: data.image,
      category: { connect: { id: data.categoryId } },
      tags: { set: data.tagIds.map((id) => ({ id })) },
    },
    select: itemSelect,
  });
}
export async function deleteItem(id: string, actor: Actor) {
  await ownedItem(id, actor);
  await prisma.$transaction(async (tx) => {
    // Disconnect through Prisma to preserve links belonging to other items.
    await tx.item.update({ where: { id }, data: { tags: { set: [] } } });
    await tx.savedItem.deleteMany({ where: { itemId: id } });
    await tx.claim.deleteMany({ where: { itemId: id } });
    await tx.item.delete({ where: { id } });
  });
}
