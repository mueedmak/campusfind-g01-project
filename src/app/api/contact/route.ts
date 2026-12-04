import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/validation";
import { errorResponse } from "@/lib/errors";
import { checkOrigin, rateLimit } from "@/lib/security";
export async function POST(request: NextRequest) {
  try {
    checkOrigin(request);
    await rateLimit(
      `contact:${request.headers.get("x-forwarded-for") || "local"}`,
      10,
    );
    const data = contactSchema.parse(await request.json());
    const record = await prisma.contactMessage.create({
      data,
      select: { id: true },
    });
    return NextResponse.json(
      {
        message: "Your message has been saved for the campus team.",
        id: record.id,
      },
      { status: 201 },
    );
  } catch (e) {
    return errorResponse(e);
  }
}
