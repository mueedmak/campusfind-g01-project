import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { pageUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { objectId } from "@/lib/validation";
import { PageHeading } from "@/components/ui";
export const metadata: Metadata = {
  title: "Claim details",
  description: "Private details and review outcome for a claim.",
};
export default async function Claim({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await pageUser(`/dashboard/claims/${id}`);
  if (!objectId.safeParse(id).success) notFound();
  const claim = await prisma.claim.findUnique({
    where: { id },
    select: {
      id: true,
      claimantId: true,
      status: true,
      message: true,
      reviewNote: true,
      item: { select: { id: true, title: true } },
    },
  });
  if (!claim) notFound();
  if (claim.claimantId !== user.id && user.role === "USER")
    redirect("/forbidden");
  return (
    <div className="container page-section">
      <PageHeading
        eyebrow={claim.status}
        title={claim.item.title}
        description="Claim information is restricted to the claimant and authorised campus staff."
      />
      <div className="about-panel">
        <h2>Your identifying details</h2>
        <p>{claim.message}</p>
        <h3>Staff response</h3>
        <p>{claim.reviewNote || "Your claim is waiting for review."}</p>
        <Link className="button secondary" href={`/items/${claim.item.id}`}>
          View report
        </Link>
      </div>
    </div>
  );
}
