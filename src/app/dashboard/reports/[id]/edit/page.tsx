import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { pageUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { objectId } from "@/lib/validation";
import { itemSelect, serializeItem } from "@/lib/items";
import { ReportForm } from "@/components/forms";
import { PageHeading } from "@/components/ui";
export const metadata: Metadata = {
  title: "Edit report",
  description: "Update a report you own or administer.",
};
export default async function Edit({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await pageUser(`/dashboard/reports/${id}/edit`);
  if (!objectId.safeParse(id).success) notFound();
  const item = await prisma.item.findUnique({
    where: { id },
    select: itemSelect,
  });
  if (!item) notFound();
  if (item.ownerId !== user.id && user.role !== "ADMIN") redirect("/forbidden");
  const [categories, tags] = await Promise.all([
    prisma.category.findMany({ select: { id: true, name: true } }),
    prisma.tag.findMany({ select: { id: true, name: true } }),
  ]);
  return (
    <div className="container page-section">
      <PageHeading
        eyebrow="KEEP THE BOARD CURRENT"
        title="Update your report."
        description="Changes are validated on the server and saved to the database."
      />
      <div className="narrow">
        <ReportForm
          categories={categories}
          tags={tags}
          item={serializeItem(item)}
        />
      </div>
    </div>
  );
}
