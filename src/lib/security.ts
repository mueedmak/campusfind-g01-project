import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { prisma } from "./prisma";
import { AppError } from "./errors";
export function checkOrigin(request: NextRequest) {
  const limit = request.nextUrl.pathname === "/api/upload" ? 2300000 : 65536;
  if (Number(request.headers.get("content-length") || 0) > limit)
    throw new AppError(400, "Request is too large.");
  const origin = request.headers.get("origin");
  const expected = new URL(process.env.AUTH_URL || request.url).origin;
  if (origin && origin !== expected)
    throw new AppError(403, "Cross-origin requests are not allowed.");
  if (request.headers.get("sec-fetch-site") === "cross-site")
    throw new AppError(403, "Cross-site requests are not allowed.");
}
export async function rateLimit(key: string, max = 10, minutes = 15) {
  const id = createHash("sha256").update(key).digest("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + minutes * 60000);
  const existing = await prisma.rateLimit.findUnique({ where: { id } });
  if (existing && existing.expiresAt <= now)
    await prisma.rateLimit.updateMany({
      where: { id, expiresAt: { lte: now } },
      data: { count: 0, expiresAt },
    });
  const record = await prisma.rateLimit.upsert({
    where: { id },
    create: { id, count: 1, expiresAt },
    update: { count: { increment: 1 } },
  });
  if (record.count > max)
    throw new AppError(
      429,
      "Too many attempts. Please try again in 15 minutes.",
    );
}
