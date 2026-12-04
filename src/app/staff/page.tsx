import type { Metadata } from "next";
import Link from "next/link";
import { pageUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { claimSelect } from "@/lib/claims";
import { PageHeading, EmptyState } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { reviewAction } from "@/app/actions";
export const metadata: Metadata = {
  title: "Staff handover desk",
  description: "Review ownership claims and record verified handovers.",
};
export default async function Staff() {
  await pageUser("/staff", ["STAFF", "ADMIN"]);
  const claims = await prisma.claim.findMany({
    select: claimSelect,
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <div className="container page-section">
      <PageHeading
        eyebrow="STAFF & ADMIN"
        title="Help make the connection."
        description="Check identifying details before approving. An approved claim marks the report as RETURNED and closes competing claims."
      />
      {claims.length ? (
        claims.map((c) => (
          <article key={c.id} className="about-panel">
            <h2>
              <Link href={`/items/${c.itemId}`}>{c.item.title}</Link>
            </h2>
            <p>
              Claimant: {c.claimant.name} · {c.status}
            </p>
            <p>{c.message}</p>
            {c.status === "PENDING" ? (
              <ActionForm action={reviewAction} label="Save review">
                <input type="hidden" name="id" value={c.id} />
                <label>
                  Decision
                  <select name="status">
                    <option value="APPROVED">Approve verified claim</option>
                    <option value="REJECTED">Reject claim</option>
                  </select>
                </label>
                <label>
                  Review note
                  <textarea
                    name="reviewNote"
                    required
                    minLength={5}
                    maxLength={500}
                  />
                </label>
              </ActionForm>
            ) : (
              <p>Review note: {c.reviewNote}</p>
            )}
          </article>
        ))
      ) : (
        <EmptyState
          title="No claims to review"
          description="Incoming ownership claims will appear here."
        />
      )}
    </div>
  );
}
