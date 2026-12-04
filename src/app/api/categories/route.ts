import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { errorResponse } from "@/lib/errors";
export async function GET() {
  try {
    return NextResponse.json({
      categories: await prisma.category.findMany({
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      }),
    });
  } catch (e) {
    return errorResponse(e);
  }
}
