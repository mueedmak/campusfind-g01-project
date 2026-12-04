import type { Metadata } from "next";
import { pageUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { PageHeading } from "@/components/ui";
import { ReportForm } from "@/components/forms";
export const metadata: Metadata = {
  title: "Report an item",
  description:
    "Create a lost or found report, linked securely to your campus account.",
};
export default async function Report() {
  await pageUser("/report");
  const [categories, tags] = await Promise.all([
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.tag.findMany({ select: { id: true, name: true } }),
  ]);
  return (
    <div className="container page-section">
      <PageHeading
        eyebrow="LET’S GET IT HOME"
        title="A few details. A big difference."
        description="Share a report with your campus community. Your account owns and manages the report."
      />
      <div className="form-layout">
        <ReportForm categories={categories} tags={tags} />
        <aside className="tips">
          <span>✳</span>
          <h2>A helpful report goes a long way.</h2>
          <p>
            Describe the colour, location, and date. Keep one unique detail
            private for verification.
          </p>
          <p>
            Reporters manage their own records. Staff review ownership claims
            before arranging handovers.
          </p>
          <p>
            You can attach an image, or use the provided illustration. Your name
            and email are not shown publicly.
          </p>
        </aside>
      </div>
    </div>
  );
}
