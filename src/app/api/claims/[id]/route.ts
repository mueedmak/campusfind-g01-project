import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { claimSelect, reviewClaim } from "@/lib/claims";
import { objectId } from "@/lib/validation";
import { errorResponse, AppError } from "@/lib/errors";
import { checkOrigin } from "@/lib/security";
interface Context {
  params: Promise<{ id: string }>;
}
export async function GET(_request: NextRequest, { params }: Context) {
  try {
    const user = await requireUser();
    const { id } = await params;
    objectId.parse(id);
    const claim = await prisma.claim.findUnique({
      where: { id },
      select: claimSelect,
    });
    if (!claim) throw new AppError(404, "Claim not found.");
    if (user.role === "USER" && claim.claimantId !== user.id)
      throw new AppError(403, "You may only view your own claims.");
    return NextResponse.json({ claim });
  } catch (e) {
    return errorResponse(e);
  }
}
export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    checkOrigin(request);
    const user = await requireUser(["ADMIN", "STAFF"]);
    return NextResponse.json({
      claim: await reviewClaim(
        (await params).id,
        await request.json(),
        user.id,
      ),
    });
  } catch (e) {
    return errorResponse(e);
  }
}
