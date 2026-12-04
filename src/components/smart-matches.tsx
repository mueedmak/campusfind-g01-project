"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
export function SmartMatches() {
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<
    { id: string; title: string; reason: string }[]
  >([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setDone(false);
    try {
      const response = await fetch("/api/matches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMatches(data.matches);
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Matching is unavailable.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <form onSubmit={submit} className="form-card">
        <label>
          Describe your missing item
          <textarea
            rows={4}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            minLength={10}
            maxLength={500}
            required
          />
        </label>
        <button className="button" disabled={busy}>
          {busy ? "Looking for matches…" : "Find possible matches"}
        </button>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
      </form>
      {done && (
        <div className="about-panel" role="status">
          <h2>
            {matches.length ? "Possible matches" : "No suggested matches"}
          </h2>
          {matches.map((m) => (
            <article key={m.id}>
              <h3>
                <Link href={`/items/${m.id}`}>{m.title}</Link>
              </h3>
              <p>{m.reason}</p>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
