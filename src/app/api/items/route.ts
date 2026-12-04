import { NextRequest, NextResponse } from "next/server";
import { findItems, createItem, serializeItem } from "@/lib/items";
import { requireUser } from "@/lib/authz";
import { errorResponse } from "@/lib/errors";
import { checkOrigin, rateLimit } from "@/lib/security";
export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(await findItems(request.nextUrl.searchParams));
  } catch (e) {
    return errorResponse(e);
  }
}
export async function POST(request: NextRequest) {
  try {
    checkOrigin(request);
    const user = await requireUser();
    await rateLimit(`create:${user.id}`, 30);
    const item = await createItem(await request.json(), user);
    return NextResponse.json({ item: serializeItem(item) }, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
