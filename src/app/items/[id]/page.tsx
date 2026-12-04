import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { itemSelect } from "@/lib/items";
import { objectId } from "@/lib/validation";
import { currentUser } from "@/lib/authz";
import { SaveButton } from "@/components/save-button";
import { ContactForm } from "@/components/forms";
interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}
async function getItem(id: string) {
  if (!objectId.safeParse(id).success) notFound();
  const item = await prisma.item.findUnique({
    where: { id },
    select: itemSelect,
  });
  if (!item) notFound();
  return item;
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await getItem((await params).id);
  return { title: item.title, description: item.description.slice(0, 160) };
}
export default async function Detail({ params, searchParams }: Props) {
  const item = await getItem((await params).id);
  const user = await currentUser();
  const query = await searchParams;
  const saved = user
    ? !!(await prisma.savedItem.findUnique({
        where: { userId_itemId: { userId: user.id, itemId: item.id } },
        select: { id: true },
      }))
    : false;
  const canEdit = user && (user.id === item.ownerId || user.role === "ADMIN");
  return (
    <div className="container page-section">
      <Link className="back-link" href="/items">
        ← Back to the board
      </Link>
      {(query.created || query.updated) && (
        <p className="notice" role="status">
          {query.created
            ? "Your report has been published and saved."
            : "Your changes have been saved."}
        </p>
      )}
      <div className="detail-grid">
        <div className="detail-image">
          <Image
            src={item.image}
            alt={item.title}
            width={640}
            height={560}
            priority
            unoptimized={item.image.startsWith("/api/")}
          />
        </div>
        <div>
          <span className={`badge ${item.status.toLowerCase()}`}>
            {item.status}
          </span>
          <p className="eyebrow detail-category">{item.category.name}</p>
          <h1>{item.title}</h1>
          <p className="detail-description">{item.description}</p>
          <dl>
            <div>
              <dt>Location</dt>
              <dd>{item.location}</dd>
            </div>
            <div>
              <dt>Lost / found date</dt>
              <dd>{item.occurredAt.toISOString().slice(0, 10)}</dd>
            </div>
            <div>
              <dt>Reference</dt>
              <dd>CF-{item.id.slice(-8).toUpperCase()}</dd>
            </div>
          </dl>
          <div className="tag-options">
            {item.tags.map((t) => (
              <span key={t.id} className="badge found">
                {t.name}
              </span>
            ))}
          </div>
          <SaveButton
            id={item.id}
            title={item.title}
            active={saved}
            loggedIn={!!user}
          />
          {canEdit && (
            <Link
              className="button secondary"
              href={`/dashboard/reports/${item.id}/edit`}
            >
              Edit report
            </Link>
          )}
          <p className="fine">
            Meet at the campus help desk. Keep personal information and
            identifying details private.
          </p>
        </div>
      </div>
      <div className="narrow detail-form">
        {item.status === "RETURNED" ? (
          <p className="notice">This item has been returned.</p>
        ) : !user ? (
          <Link
            className="button"
            href={`/login?callbackUrl=/items/${item.id}`}
          >
            Sign in to submit a claim
          </Link>
        ) : user.id === item.ownerId ? (
          <p className="notice">
            This is your report. Track claims and manage it from your dashboard.
          </p>
        ) : (
          <ContactForm mode="claim" itemId={item.id} itemTitle={item.title} />
        )}
      </div>
    </div>
  );
}
