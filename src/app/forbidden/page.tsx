import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui";
export const metadata: Metadata = {
  title: "Access restricted",
  description: "Your account does not have permission to access this area.",
};
export default function Forbidden() {
  return (
    <div className="container page-section">
      <div className="empty">
        <p className="eyebrow">403 / ACCESS RESTRICTED</p>
        <h1>This area needs different permissions.</h1>
        <p>
          Your account cannot access this page or another member’s private
          records.
        </p>
        <ButtonLink href="/dashboard">Return to your dashboard</ButtonLink>
      </div>
    </div>
  );
}
