import Link from "next/link";
import { pageUser } from "@/lib/authz";
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await pageUser("/admin", ["ADMIN"]);
  return (
    <>
      <nav className="subnav container" aria-label="Administration">
        <Link href="/admin">Overview & reports</Link>
        <Link href="/admin/users">Manage roles</Link>
        <Link href="/admin/messages">Messages</Link>
        <Link href="/staff">Review claims</Link>
      </nav>
      {children}
    </>
  );
}
