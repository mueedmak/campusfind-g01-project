import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { objectId } from "@/lib/validation";
import { errorResponse, AppError } from "@/lib/errors";
import { checkOrigin } from "@/lib/security";
interface Context {
  params: Promise<{ id: string }>;
}
export async function POST(request: NextRequest, { params }: Context) {
  try {
    checkOrigin(request);
    const user = await requireUser();
    const { id } = await params;
    objectId.parse(id);
    if (
      !(await prisma.item.findUnique({ where: { id }, select: { id: true } }))
    )
      throw new AppError(404, "Item not found.");
    await prisma.savedItem.upsert({
      where: { userId_itemId: { userId: user.id, itemId: id } },
      create: { userId: user.id, itemId: id },
      update: {},
    });
    return NextResponse.json({ saved: true }, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
export async function DELETE(request: NextRequest, { params }: Context) {
  try {
    checkOrigin(request);
    const user = await requireUser();
    const { id } = await params;
    objectId.parse(id);
    await prisma.savedItem.deleteMany({
      where: { userId: user.id, itemId: id },
    });
    return NextResponse.json({ saved: false });
  } catch (e) {
    return errorResponse(e);
  }
}
