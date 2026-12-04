import type { Metadata } from "next";
import Link from "next/link";
import { pageUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { PageHeading, EmptyState } from "@/components/ui";
export const metadata: Metadata = {
  title: "My claims",
  description: "Track ownership claims and campus-team decisions.",
};
export default async function Claims() {
  const user = await pageUser("/dashboard/claims");
  const claims = await prisma.claim.findMany({
    where: { claimantId: user.id },
    select: {
      id: true,
      status: true,
      createdAt: true,
      item: { select: { title: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="container page-section">
      <PageHeading
        eyebrow="YOUR REQUESTS"
        title="One step closer to home."
        description="Only your claims appear here. Campus staff verify ownership before approving handovers."
      />
      {claims.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Status</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {claims.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Link href={`/dashboard/claims/${c.id}`}>
                      {c.item.title}
                    </Link>
                  </td>
                  <td>{c.status}</td>
                  <td>{c.createdAt.toISOString().slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="No claims yet"
          description="Open a report and submit identifying details if you recognise an item."
        />
      )}
    </div>
  );
}
