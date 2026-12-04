import { z } from "zod";
export const objectId = z
  .string()
  .regex(/^[0-9a-f]{24}$/i, "Invalid record ID.");
export const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(72),
});
export const registerSchema = credentialsSchema.extend({
  name: z.string().trim().min(2).max(80),
  password: z
    .string()
    .min(8)
    .max(72)
    .regex(/[a-z]/, "Include a lowercase letter.")
    .regex(/[A-Z]/, "Include an uppercase letter.")
    .regex(/[0-9]/, "Include a number."),
});
export const itemSchema = z.object({
  title: z.string().trim().min(4).max(120),
  description: z.string().trim().min(20).max(2000),
  location: z.string().trim().min(2).max(120),
  status: z.enum(["LOST", "FOUND", "RETURNED"]),
  categoryId: objectId,
  date: z.iso
    .date()
    .refine(
      (value) => new Date(value + "T00:00:00Z").getTime() <= Date.now(),
      "Choose today or an earlier date.",
    ),
  image: z
    .string()
    .regex(
      /^\/(?:items\/[a-z]+\.svg|api\/images\/[0-9a-f]{24})$/,
      "Use an uploaded image or a provided illustration.",
    ),
  tagIds: z.array(objectId).max(5).default([]),
});
export const claimSchema = z.object({
  itemId: objectId,
  message: z.string().trim().min(20).max(1500),
});
export const reviewSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  reviewNote: z.string().trim().min(5).max(500),
});
export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().toLowerCase().email().max(254),
  message: z.string().trim().min(20).max(2000),
});
export const roleSchema = z.object({
  role: z.enum(["USER", "STAFF", "ADMIN"]),
});
export const safeCallback = (value: unknown) =>
  typeof value === "string" && /^\/(?!\/)/.test(value) && !value.includes("\\")
    ? value
    : "/dashboard";
