"use server";
import { hash } from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/authz";
import {
  registerSchema,
  credentialsSchema,
  safeCallback,
  objectId,
  roleSchema,
  contactSchema,
} from "@/lib/validation";
import { createItem, updateItem, deleteItem } from "@/lib/items";
import { createClaim, reviewClaim } from "@/lib/claims";
import { actionMessage, AppError } from "@/lib/errors";
import { rateLimit } from "@/lib/security";
export interface ActionState {
  error?: string;
  success?: string;
}
export async function loginAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  const parsed = credentialsSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: "Enter a valid email and password." };
  try {
    await signIn("credentials", { ...parsed.data, redirect: false });
  } catch (e) {
    if (e instanceof AuthError)
      return {
        error:
          "Incorrect email or password, or too many attempts. Please try again.",
      };
    return {
      error:
        "Sign-in is unavailable. Check the database connection and try again.",
    };
  }
  redirect(safeCallback(form.get("callbackUrl")));
}
export async function registerAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    const data = registerSchema.parse(Object.fromEntries(form));
    await rateLimit(`register-email:${data.email}`, 5);
    if (
      await prisma.user.findUnique({
        where: { email: data.email },
        select: { id: true },
      })
    )
      return { error: "That email is already registered." };
    await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: await hash(data.password, 12),
        role: "USER",
      },
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  redirect("/login?registered=1");
}
export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
export async function githubAction() {
  if (!process.env.AUTH_GITHUB_ID || !process.env.AUTH_GITHUB_SECRET)
    redirect("/login?error=OAuthNotConfigured");
  await signIn("github", { redirectTo: "/dashboard" });
}
function itemInput(form: FormData) {
  return {
    ...Object.fromEntries(form),
    tagIds: form.getAll("tagIds").filter(Boolean),
  };
}
export async function createReportAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  let id: string;
  try {
    const user = await requireUser();
    await rateLimit(`create:${user.id}`, 30);
    id = (await createItem(itemInput(form), user)).id;
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/items");
  revalidatePath("/dashboard");
  redirect(`/items/${id}?created=1`);
}
export async function updateReportAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  let id: string;
  try {
    const user = await requireUser();
    id = objectId.parse(form.get("id"));
    await updateItem(id, itemInput(form), user);
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/items");
  revalidatePath(`/items/${id}`);
  revalidatePath("/dashboard");
  redirect(`/items/${id}?updated=1`);
}
export async function deleteReportAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    const user = await requireUser();
    await deleteItem(objectId.parse(form.get("id")), user);
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/items");
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  redirect("/dashboard?deleted=1");
}
export async function claimAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    const user = await requireUser();
    await rateLimit(`claim:${user.id}`, 20);
    await createClaim(Object.fromEntries(form), user.id);
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/dashboard/claims");
  return {
    success:
      "Your claim has been saved. Follow its review status in My claims.",
  };
}
export async function reviewAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    const user = await requireUser(["STAFF", "ADMIN"]);
    await reviewClaim(
      objectId.parse(form.get("id")),
      Object.fromEntries(form),
      user.id,
    );
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/staff");
  revalidatePath("/admin");
  revalidatePath("/dashboard/claims");
  revalidatePath("/items");
  return { success: "Claim review saved." };
}
export async function roleAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    const admin = await requireUser(["ADMIN"]);
    const id = objectId.parse(form.get("id"));
    if (id === admin.id)
      throw new AppError(400, "You cannot change your own role.");
    const { role } = roleSchema.parse(Object.fromEntries(form));
    await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id }, data: { role } });
      await tx.auditLog.create({
        data: { actorId: admin.id, action: `ROLE_${role}`, targetId: id },
      });
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/users");
  return {
    success:
      "Role updated. The member should sign out and sign in again to refresh navigation permissions.",
  };
}
export async function contactAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    const data = contactSchema.parse(Object.fromEntries(form));
    await rateLimit(`contact-email:${data.email}`, 5);
    await prisma.contactMessage.create({ data });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/messages");
  return { success: "Your message has been saved for the campus team." };
}
export async function resolveMessageAction(
  _state: ActionState,
  form: FormData,
): Promise<ActionState> {
  try {
    await requireUser(["ADMIN"]);
    await prisma.contactMessage.update({
      where: { id: objectId.parse(form.get("id")) },
      data: { resolved: true },
    });
  } catch (e) {
    return { error: actionMessage(e) };
  }
  revalidatePath("/admin/messages");
  return { success: "Message marked resolved." };
}
