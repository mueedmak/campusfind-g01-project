import type { Metadata } from "next";
import Link from "next/link";
import { pageUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { PageHeading } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { deleteReportAction } from "@/app/actions";
export const metadata: Metadata = {
  title: "Admin dashboard",
  description: "Manage campus reports and view moderation activity.",
};
export default async function Admin() {
  await pageUser("/admin", ["ADMIN"]);
  const [users, reports, pending, returned, items, audits] = await Promise.all([
    prisma.user.count(),
    prisma.item.count(),
    prisma.claim.count({ where: { status: "PENDING" } }),
    prisma.item.count({ where: { status: "RETURNED" } }),
    prisma.item.findMany({
      select: {
        id: true,
        title: true,
        status: true,
        owner: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    prisma.auditLog.findMany({
      select: {
        id: true,
        action: true,
        createdAt: true,
        actor: { select: { name: true } },
      },
      take: 10,
      orderBy: { createdAt: "desc" },
    }),
  ]);
  return (
    <div className="container page-section">
      <PageHeading
        eyebrow="ADMINISTRATION"
        title="A campus-wide view."
        description="Manage reports, roles, and messages. Every administrative mutation is checked on the server."
      />
      <div className="stats-grid">
        {[
          ["Members", users],
          ["Reports", reports],
          ["Pending claims", pending],
          ["Returned", returned],
        ].map(([label, count]) => (
          <div key={String(label)} className="stat-card">
            <strong>{count}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Latest reports (up to 100)</th>
              <th>Reporter</th>
              <th>Status</th>
              <th>Manage</th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id}>
                <td>
                  <Link href={`/items/${i.id}`}>{i.title}</Link>
                </td>
                <td>{i.owner.name}</td>
                <td>{i.status}</td>
                <td>
                  <div className="row-actions">
                    <Link href={`/dashboard/reports/${i.id}/edit`}>Edit</Link>
                    <ActionForm
                      action={deleteReportAction}
                      label="Delete"
                      compact
                      danger
                    >
                      <input type="hidden" name="id" value={i.id} />
                    </ActionForm>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="about-panel">
        <h2>Recent audit activity</h2>
        {audits.length ? (
          audits.map((a) => (
            <p key={a.id}>
              {a.actor.name} · {a.action} ·{" "}
              {a.createdAt.toISOString().slice(0, 10)}
            </p>
          ))
        ) : (
          <p>No role changes or claim reviews yet.</p>
        )}
      </div>
    </div>
  );
}
