import type { Metadata } from "next";
import { pageUser } from "@/lib/authz";
import { PageHeading } from "@/components/ui";
import { ItemList } from "@/components/item-list";
export const metadata: Metadata = {
  title: "Saved items",
  description: "Your saved campus reports, kept with your account.",
};
export default async function Saved({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await pageUser("/saved");
  return (
    <div className="container page-section">
      <PageHeading
        eyebrow="YOUR SHORTLIST"
        title="Keep an eye on it."
        description="Your saved reports stay with your account across visits."
      />
      <ItemList mode="saved" params={await searchParams} />
    </div>
  );
}
