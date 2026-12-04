import type { Metadata } from "next";
import Link from "next/link";
import { currentUser } from "@/lib/authz";
import { redirect } from "next/navigation";
import { safeCallback } from "@/lib/validation";
import { AuthForm } from "@/components/auth-form";
import { PageHeading } from "@/components/ui";
import { githubAction } from "@/app/actions";
export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to manage reports, claims, and saved items.",
};
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  if (await currentUser()) redirect("/dashboard");
  const query = await searchParams;
  return (
    <div className="container page-section">
      <div className="narrow auth-panel">
        <PageHeading
          eyebrow="WELCOME BACK"
          title="Good to see you again."
          description="Your reports, saved items, and claims are waiting."
        />
        {query.registered && (
          <p className="notice">Account created. You can now sign in.</p>
        )}
        {query.error && (
          <p className="error" role="alert">
            {query.error === "OAuthAccountNotLinked"
              ? "This email already belongs to another account. Use your original sign-in method."
              : "Sign-in was not completed. Please try again."}
          </p>
        )}
        <AuthForm mode="login" callbackUrl={safeCallback(query.callbackUrl)} />
        {process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET && (
          <form action={githubAction}>
            <button className="button secondary">Continue with GitHub</button>
          </form>
        )}
        <p className="fine">
          New here? <Link href="/register">Create an account →</Link>
        </p>
      </div>
    </div>
  );
}
