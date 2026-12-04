import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/authz";
import { AuthForm } from "@/components/auth-form";
import { PageHeading } from "@/components/ui";
export const metadata: Metadata = {
  title: "Create account",
  description:
    "Join CampusFind to report items and reconnect belongings with their owners.",
};
export default async function Register() {
  if (await currentUser()) redirect("/dashboard");
  return (
    <div className="container page-section">
      <div className="narrow auth-panel">
        <PageHeading
          eyebrow="JOIN THE COMMUNITY"
          title="Be someone’s good news."
          description="Create your account to report, save, and claim campus belongings."
        />
        <AuthForm mode="register" />
        <p className="fine">
          Already registered? <Link href="/login">Sign in →</Link>
        </p>
      </div>
    </div>
  );
}
