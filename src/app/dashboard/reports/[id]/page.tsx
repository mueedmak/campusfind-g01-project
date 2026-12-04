import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { pageUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { objectId } from "@/lib/validation";
import { PageHeading } from "@/components/ui";
export const metadata: Metadata = {
  title: "Manage report",
  description: "Private management view for your own report.",
};
export default async function OwnReport({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await pageUser(`/dashboard/reports/${id}`);
  if (!objectId.safeParse(id).success) notFound();
  const item = await prisma.item.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      ownerId: true,
      status: true,
      _count: { select: { claims: true } },
    },
  });
  if (!item) notFound();
  if (item.ownerId !== user.id && user.role !== "ADMIN") redirect("/forbidden");
  return (
    <div className="container page-section">
      <PageHeading
        eyebrow="REPORT MANAGEMENT"
        title={item.title}
        description="This management view is restricted to the report owner and administrators."
      />
      <p>Status: {item.status}</p>
      <p>Claims awaiting or completed review: {item._count.claims}</p>
      <div className="row-actions">
        <Link className="button" href={`/dashboard/reports/${id}/edit`}>
          Edit report
        </Link>
        <Link className="button secondary" href={`/items/${id}`}>
          Public view
        </Link>
      </div>
    </div>
  );
}
