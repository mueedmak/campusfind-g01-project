import { NextRequest, NextResponse } from "next/server";
import { requireUser, safeUserSelect } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { objectId, roleSchema } from "@/lib/validation";
import { errorResponse, AppError } from "@/lib/errors";
import { checkOrigin } from "@/lib/security";
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    checkOrigin(request);
    const admin = await requireUser(["ADMIN"]);
    const { id } = await params;
    objectId.parse(id);
    const data = roleSchema.parse(await request.json());
    if (id === admin.id)
      throw new AppError(400, "You cannot change your own role.");
    const user = await prisma.$transaction(async (tx) => {
      const changed = await tx.user.update({
        where: { id },
        data,
        select: safeUserSelect,
      });
      await tx.auditLog.create({
        data: { actorId: admin.id, action: `ROLE_${data.role}`, targetId: id },
      });
      return changed;
    });
    return NextResponse.json({ user });
  } catch (e) {
    return errorResponse(e);
  }
}
