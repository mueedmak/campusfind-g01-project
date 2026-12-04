import { NextResponse } from "next/server";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/errors";
export async function GET() {
  try {
    await requireUser(["ADMIN"]);
    const [users, reports, pendingClaims, returned] = await Promise.all([
      prisma.user.count(),
      prisma.item.count(),
      prisma.claim.count({ where: { status: "PENDING" } }),
      prisma.item.count({ where: { status: "RETURNED" } }),
    ]);
    return NextResponse.json({ users, reports, pendingClaims, returned });
  } catch (e) {
    return errorResponse(e);
  }
}
