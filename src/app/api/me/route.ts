import { NextResponse } from "next/server";
import { requireUser } from "@/lib/authz";
import { errorResponse } from "@/lib/errors";
export async function GET() {
  try {
    return NextResponse.json({ user: await requireUser() });
  } catch (e) {
    return errorResponse(e);
  }
}
