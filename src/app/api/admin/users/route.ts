import { NextResponse } from "next/server";
import { requireUser, safeUserSelect } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/errors";
export async function GET() {
  try {
    await requireUser(["ADMIN"]);
    return NextResponse.json({
      users: await prisma.user.findMany({
        select: safeUserSelect,
        orderBy: { createdAt: "desc" },
      }),
    });
  } catch (e) {
    return errorResponse(e);
  }
}
