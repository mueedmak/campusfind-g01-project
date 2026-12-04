import Link from "next/link";
import { pageUser } from "@/lib/authz";
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await pageUser("/dashboard");
  return (
    <>
      <nav className="subnav container" aria-label="Your account">
        <Link href="/dashboard">My reports</Link>
        <Link href="/dashboard/claims">My claims</Link>
        <Link href="/saved">Saved items</Link>
        <Link href="/dashboard/matches">Smart matching</Link>
        <Link href="/report">New report</Link>
      </nav>
      {children}
    </>
  );
}
