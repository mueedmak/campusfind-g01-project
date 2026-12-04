import type { Metadata } from "next";
import Link from "next/link";
import { pageUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { PageHeading, EmptyState } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { deleteReportAction } from "@/app/actions";
export const metadata: Metadata = {
  title: "My dashboard",
  description: "Manage reports owned by your account.",
};
export default async function Dashboard() {
  const user = await pageUser("/dashboard");
  const items = await prisma.item.findMany({
    where: { ownerId: user.id },
    select: { id: true, title: true, status: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="container page-section">
      <PageHeading
        eyebrow={`${user.role} ACCOUNT`}
        title={`Hello, ${user.name}.`}
        description="Your reports are saved securely and stay with your account across visits."
      />
      <Link className="button" href="/report">
        ＋ Report an item
      </Link>
      {items.length ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Your report</th>
                <th>Status</th>
                <th>Manage</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link href={`/dashboard/reports/${item.id}`}>
                      {item.title}
                    </Link>
                  </td>
                  <td>{item.status}</td>
                  <td>
                    <div className="row-actions">
                      <Link href={`/dashboard/reports/${item.id}/edit`}>
                        Edit
                      </Link>
                      <ActionForm
                        action={deleteReportAction}
                        label="Delete"
                        danger
                        compact
                      >
                        <input type="hidden" name="id" value={item.id} />
                      </ActionForm>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="No reports yet"
          description="Create a report to help your campus community."
        />
      )}
    </div>
  );
}
