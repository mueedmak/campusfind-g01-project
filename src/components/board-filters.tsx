"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
interface BoardFiltersProps {
  categories: { id: string; name: string }[];
  values: { q: string; status: string; category: string; sort: string };
  basePath: string;
}
export function BoardFilters({
  categories,
  values,
  basePath,
}: BoardFiltersProps) {
  const [q, setQ] = useState(values.q);
  const [status, setStatus] = useState(values.status);
  const [category, setCategory] = useState(values.category);
  const [sort, setSort] = useState(values.sort);
  const router = useRouter();
  function clear() {
    setQ("");
    setStatus("");
    setCategory("");
    setSort("newest");
    router.push(basePath);
    router.refresh();
  }
  return (
    <form action={basePath} className="filters">
      <label>
        Search items
        <input
          name="q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by item, description, or location"
          maxLength={120}
        />
      </label>
      <div className="filter-row">
        <label>
          Status
          <select
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All items</option>
            <option value="LOST">Lost</option>
            <option value="FOUND">Found</option>
            <option value="RETURNED">Returned</option>
          </select>
        </label>
        <label>
          Category
          <select
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Sort by
          <select
            name="sort"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="newest">Newest first</option>
            <option value="name">Name A–Z</option>
          </select>
        </label>
        <button className="button" type="submit">
          Apply filters
        </button>
        <button className="button secondary" type="button" onClick={clear}>
          Clear filters
        </button>
      </div>
    </form>
  );
}
