import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/authz";
import { errorResponse, AppError } from "@/lib/errors";
import { checkOrigin, rateLimit } from "@/lib/security";
export async function POST(request: NextRequest) {
  try {
    checkOrigin(request);
    const user = await requireUser();
    await rateLimit(`upload:${user.id}`, 15);
    const length = Number(request.headers.get("content-length"));
    if (length > 2300000)
      throw new AppError(400, "Images must be 2 MB or smaller.");
    const form = await request.formData();
    const file = form.get("file");
    if (
      !(file instanceof File) ||
      file.size === 0 ||
      file.size > 2 * 1024 * 1024
    )
      throw new AppError(400, "Choose a PNG, JPEG, or WebP image up to 2 MB.");
    const data = Buffer.from(await file.arrayBuffer());
    const png = data
      .subarray(0, 8)
      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
    const jpg = data[0] === 255 && data[1] === 216 && data[2] === 255;
    const webp =
      data.toString("ascii", 0, 4) === "RIFF" &&
      data.toString("ascii", 8, 12) === "WEBP";
    const mime = png
      ? "image/png"
      : jpg
        ? "image/jpeg"
        : webp
          ? "image/webp"
          : null;
    if (!mime || file.type !== mime)
      throw new AppError(
        400,
        "The file must be a valid PNG, JPEG, or WebP image.",
      );
    const image = await prisma.image.create({
      data: { ownerId: user.id, mime, data },
      select: { id: true },
    });
    return NextResponse.json(
      { url: `/api/images/${image.id}` },
      { status: 201 },
    );
  } catch (e) {
    return errorResponse(e);
  }
}
