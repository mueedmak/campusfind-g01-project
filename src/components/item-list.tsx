import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { currentUser } from "@/lib/authz";
import { findItems, itemSelect, serializeItem } from "@/lib/items";
import { ItemCard } from "./item-card";
import { EmptyState } from "./ui";
import { BoardFilters } from "./board-filters";
interface ItemListProps {
  mode?: "all" | "saved" | "recent";
  params?: Record<string, string | undefined>;
}
export async function ItemList({ mode = "all", params = {} }: ItemListProps) {
  const user = await currentUser();
  const query = new URLSearchParams(
    Object.entries(params).filter(
      (entry): entry is [string, string] => entry[1] !== undefined,
    ),
  );
  const [result, categories, saves] = await Promise.all([
    mode === "saved"
      ? prisma.savedItem
          .findMany({
            where: { userId: user!.id },
            select: { item: { select: itemSelect } },
            orderBy: { createdAt: "desc" },
          })
          .then((rows) => ({
            items: rows.map((r) => serializeItem(r.item)),
            total: rows.length,
            page: 1,
            pages: 1,
          }))
      : findItems(query),
    prisma.category.findMany({
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    user
      ? prisma.savedItem.findMany({
          where: { userId: user.id },
          select: { itemId: true },
        })
      : Promise.resolve([]),
  ]);
  const saved = new Set(saves.map((s) => s.itemId));
  let items = result.items;
  if (mode === "saved") {
    const q = (params.q || "").toLowerCase();
    items = items.filter(
      (i) =>
        (!q ||
          `${i.title} ${i.description} ${i.location}`
            .toLowerCase()
            .includes(q)) &&
        (!params.status || i.status === params.status) &&
        (!params.category || i.categoryId === params.category),
    );
    if (params.sort === "name")
      items.sort((a, b) => a.title.localeCompare(b.title));
  }
  if (mode === "recent") items = items.slice(0, 4);
  const basePath = mode === "saved" ? "/saved" : "/items";
  return (
    <>
      {mode !== "recent" && (
        <>
          <BoardFilters
            key={query.toString()}
            categories={categories}
            basePath={basePath}
            values={{
              q: params.q || "",
              status: params.status || "",
              category: params.category || "",
              sort: params.sort || "newest",
            }}
          />
          <p className="result-count">
            {mode === "saved" ? items.length : result.total} reports · page{" "}
            {result.page} of {Math.max(1, result.pages)}
          </p>
        </>
      )}
      {items.length ? (
        <div className="item-grid">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              saved={saved.has(item.id)}
              loggedIn={!!user}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            mode === "saved" ? "No saved items match" : "No matching items"
          }
          description="Try clearing your filters or browse the item board."
        />
      )}
      {mode === "all" && result.pages > 1 && (
        <nav className="pagination" aria-label="Results pages">
          {result.page > 1 && (
            <Link
              className="button secondary"
              href={`${basePath}?${new URLSearchParams({ ...Object.fromEntries(query), page: String(result.page - 1) })}`}
            >
              ← Previous
            </Link>
          )}
          {result.page < result.pages && (
            <Link
              className="button secondary"
              href={`${basePath}?${new URLSearchParams({ ...Object.fromEntries(query), page: String(result.page + 1) })}`}
            >
              Next →
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
