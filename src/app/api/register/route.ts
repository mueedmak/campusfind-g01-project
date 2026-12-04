import { NextRequest, NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validation";
import { errorResponse, AppError } from "@/lib/errors";
import { checkOrigin, rateLimit } from "@/lib/security";
export async function POST(request: NextRequest) {
  try {
    checkOrigin(request);
    await rateLimit(
      `register:${request.headers.get("x-forwarded-for") || "local"}`,
      10,
    );
    const data = registerSchema.parse(await request.json());
    if (
      await prisma.user.findUnique({
        where: { email: data.email },
        select: { id: true },
      })
    )
      throw new AppError(400, "That email is already registered.");
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: await hash(data.password, 12),
        role: "USER",
      },
      select: { id: true, name: true, email: true, role: true },
    });
    return NextResponse.json({ user }, { status: 201 });
  } catch (e) {
    return errorResponse(e);
  }
}
