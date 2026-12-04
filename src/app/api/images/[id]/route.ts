import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { objectId } from "@/lib/validation";
import { errorResponse, AppError } from "@/lib/errors";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    objectId.parse(id);
    const image = await prisma.image.findUnique({
      where: { id },
      select: { data: true, mime: true },
    });
    if (!image) throw new AppError(404, "Image not found.");
    return new NextResponse(new Uint8Array(image.data), {
      headers: {
        "Content-Type": image.mime,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public,max-age=31536000,immutable",
      },
    });
  } catch (e) {
    return errorResponse(e);
  }
}
