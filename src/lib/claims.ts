import "server-only";
import { prisma } from "./prisma";
import { claimSchema, objectId, reviewSchema } from "./validation";
import { AppError } from "./errors";
export const claimSelect = {
  id: true,
  itemId: true,
  claimantId: true,
  status: true,
  message: true,
  reviewNote: true,
  createdAt: true,
  item: { select: { id: true, title: true, status: true } },
  claimant: { select: { id: true, name: true } },
  reviewer: { select: { id: true, name: true } },
} as const;
export async function createClaim(input: unknown, userId: string) {
  const data = claimSchema.parse(input);
  const item = await prisma.item.findUnique({
    where: { id: data.itemId },
    select: { id: true, ownerId: true, status: true },
  });
  if (!item) throw new AppError(404, "Item not found.");
  if (item.ownerId === userId)
    throw new AppError(400, "You cannot claim your own report.");
  if (item.status === "RETURNED")
    throw new AppError(400, "This item has already been returned.");
  return prisma.claim.create({
    data: { ...data, claimantId: userId },
    select: claimSelect,
  });
}
export async function reviewClaim(
  id: string,
  input: unknown,
  reviewerId: string,
) {
  objectId.parse(id);
  const data = reviewSchema.parse(input);
  return prisma.$transaction(async (tx) => {
    const claim = await tx.claim.findUnique({
      where: { id },
      include: { item: true },
    });
    if (!claim) throw new AppError(404, "Claim not found.");
    if (claim.status !== "PENDING")
      throw new AppError(400, "This claim has already been reviewed.");
    if (claim.claimantId === reviewerId)
      throw new AppError(403, "You cannot review your own claim.");
    if (data.status === "APPROVED" && claim.item.status === "RETURNED")
      throw new AppError(400, "This item has already been returned.");
    const changed = await tx.claim.update({
      where: { id },
      data: { ...data, reviewerId },
      select: claimSelect,
    });
    if (data.status === "APPROVED") {
      await tx.item.update({
        where: { id: claim.itemId },
        data: { status: "RETURNED" },
      });
      await tx.claim.updateMany({
        where: { itemId: claim.itemId, id: { not: id }, status: "PENDING" },
        data: {
          status: "REJECTED",
          reviewerId,
          reviewNote: "Another verified claim was approved.",
        },
      });
    }
    await tx.auditLog.create({
      data: {
        actorId: reviewerId,
        action: `CLAIM_${data.status}`,
        targetId: id,
      },
    });
    return changed;
  });
}
