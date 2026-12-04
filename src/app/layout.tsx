import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { currentUser } from "@/lib/authz";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: {
    default: "CampusFind — Back where it belongs",
    template: "%s | CampusFind",
  },
  description:
    "Report, find, and safely return campus belongings. Persistent reports and verified handovers.",
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await currentUser();
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Navbar
          campus="G01 · BCY-5C"
          user={user ? { name: user.name, role: user.role } : null}
        />
        <main id="main" className="min-h-[60vh]">
          {children}
        </main>
        <Footer group="G01" />
      </body>
    </html>
  );
}
