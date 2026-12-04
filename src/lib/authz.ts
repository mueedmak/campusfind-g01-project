import "server-only";
import { auth } from "@/auth";
import { prisma } from "./prisma";
import { AppError } from "./errors";
import type { Role } from "@prisma/client";
import { redirect } from "next/navigation";
export const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  active: true,
  createdAt: true,
} as const;
export async function currentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: safeUserSelect,
  });
  return user?.active ? user : null;
}
export async function requireUser(roles?: Role[]) {
  const user = await currentUser();
  if (!user) throw new AppError(401, "Please sign in to continue.");
  if (roles && !roles.includes(user.role))
    throw new AppError(403, "You do not have permission for this action.");
  return user;
}
export async function pageUser(path: string, roles?: Role[]) {
  const user = await currentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(path)}`);
  if (roles && !roles.includes(user.role)) redirect("/forbidden");
  return user;
}
