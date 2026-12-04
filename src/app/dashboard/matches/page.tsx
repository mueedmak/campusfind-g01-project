import type { Metadata } from "next";
import { pageUser } from "@/lib/authz";
import { PageHeading } from "@/components/ui";
import { SmartMatches } from "@/components/smart-matches";
export const metadata: Metadata = {
  title: "Smart matching",
  description: "Find possible found-item matches using a description.",
};
export default async function Matches() {
  await pageUser("/dashboard/matches");
  return (
    <div className="container page-section">
      <PageHeading
        eyebrow="A LITTLE HELP FINDING IT"
        title="Describe it. Discover a lead."
        description="AI suggestions use current found reports. Suggestions are not proof of ownership; staff still verify every claim."
      />
      {!process.env.OPENAI_API_KEY && (
        <p className="notice">
          AI matching needs an OpenAI API key in the server environment. The
          standard board search and filters are always available.
        </p>
      )}
      <div className="narrow">
        <SmartMatches />
      </div>
    </div>
  );
}
