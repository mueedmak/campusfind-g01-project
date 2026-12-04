import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { itemSelect, serializeItem, updateItem, deleteItem } from "@/lib/items";
import { objectId } from "@/lib/validation";
import { requireUser } from "@/lib/authz";
import { errorResponse, AppError } from "@/lib/errors";
import { checkOrigin } from "@/lib/security";
interface Context {
  params: Promise<{ id: string }>;
}
export async function GET(_request: NextRequest, { params }: Context) {
  try {
    const { id } = await params;
    objectId.parse(id);
    const item = await prisma.item.findUnique({
      where: { id },
      select: itemSelect,
    });
    if (!item) throw new AppError(404, "Report not found.");
    return NextResponse.json({ item: serializeItem(item) });
  } catch (e) {
    return errorResponse(e);
  }
}
export async function PATCH(request: NextRequest, { params }: Context) {
  try {
    checkOrigin(request);
    const user = await requireUser();
    const { id } = await params;
    return NextResponse.json({
      item: serializeItem(await updateItem(id, await request.json(), user)),
    });
  } catch (e) {
    return errorResponse(e);
  }
}
export const PUT = PATCH;
export async function DELETE(request: NextRequest, { params }: Context) {
  try {
    checkOrigin(request);
    const user = await requireUser();
    await deleteItem((await params).id, user);
    return NextResponse.json({ message: "Report deleted." });
  } catch (e) {
    return errorResponse(e);
  }
}
