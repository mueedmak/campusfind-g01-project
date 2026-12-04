import { NextResponse } from "next/server";
import { requireUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { itemSelect, serializeItem } from "@/lib/items";
import { errorResponse } from "@/lib/errors";
export async function GET() {
  try {
    const user = await requireUser();
    const saved = await prisma.savedItem.findMany({
      where: { userId: user.id },
      select: { item: { select: itemSelect } },
    });
    return NextResponse.json({
      items: saved.map((s) => serializeItem(s.item)),
    });
  } catch (e) {
    return errorResponse(e);
  }
}
