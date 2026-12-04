import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { claimSelect, createClaim } from "@/lib/claims";
import { errorResponse } from "@/lib/errors";
import { checkOrigin, rateLimit } from "@/lib/security";
export async function GET() {
  try {
    const user = await requireUser();
    return NextResponse.json({
      claims: await prisma.claim.findMany({
        where: user.role === "USER" ? { claimantId: user.id } : {},
        select: claimSelect,
        orderBy: { createdAt: "desc" },
      }),
    });
  } catch (e) {
    return errorResponse(e);
  }
}
export async function POST(request: NextRequest) {
  try {
    checkOrigin(request);
    const user = await requireUser();
    await rateLimit(`claim:${user.id}`, 20);
    return NextResponse.json(
      { claim: await createClaim(await request.json(), user.id) },
      { status: 201 },
    );
  } catch (e) {
    return errorResponse(e);
  }
}
