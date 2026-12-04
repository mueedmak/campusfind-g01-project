import type { Metadata } from "next";
import { PageHeading } from "@/components/ui";
import { ItemList } from "@/components/item-list";
export const metadata: Metadata = {
  title: "The item board",
  description: "Search and filter database-backed campus reports.",
};
export default async function Items({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  return (
    <div className="container page-section">
      <PageHeading
        eyebrow="BROWSE THE BOARD"
        title="A missing piece might be right here."
        description="Search reports shared by your campus community. Every report is saved in our database."
      />
      <ItemList params={await searchParams} />
    </div>
  );
}
