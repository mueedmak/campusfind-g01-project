import type { Metadata } from "next";
import { pageUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { PageHeading, EmptyState } from "@/components/ui";
import { ActionForm } from "@/components/action-form";
import { resolveMessageAction } from "@/app/actions";
export const metadata: Metadata = {
  title: "Contact messages",
  description: "Read and resolve messages sent to the campus team.",
};
export default async function Messages() {
  await pageUser("/admin/messages", ["ADMIN"]);
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <div className="container page-section">
      <PageHeading
        eyebrow="CAMPUS INBOX"
        title="Messages from the community."
        description="Contact details are visible only to administrators."
      />
      {messages.length ? (
        messages.map((m) => (
          <article className="about-panel" key={m.id}>
            <h2>{m.name}</h2>
            <p>{m.email}</p>
            <p>{m.message}</p>
            {m.resolved ? (
              <span className="badge found">Resolved</span>
            ) : (
              <ActionForm
                action={resolveMessageAction}
                label="Mark resolved"
                compact
              >
                <input type="hidden" name="id" value={m.id} />
              </ActionForm>
            )}
          </article>
        ))
      ) : (
        <EmptyState
          title="Inbox clear"
          description="New contact messages will appear here."
        />
      )}
    </div>
  );
}
