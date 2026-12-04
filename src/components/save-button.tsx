"use client";
import { useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
interface SaveButtonProps {
  id: string;
  active: boolean;
  loggedIn: boolean;
  title: string;
  compact?: boolean;
}
export function SaveButton({
  id,
  active,
  loggedIn,
  title,
  compact = false,
}: SaveButtonProps) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  function toggle() {
    if (!loggedIn) {
      router.push(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }
    start(async () => {
      setError("");
      try {
        const response = await fetch(`/api/saved/${id}`, {
          method: active ? "DELETE" : "POST",
        });
        if (!response.ok) {
          const body = await response.json();
          throw new Error(body.error);
        }
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unable to save item.");
      }
    });
  }
  return (
    <>
      <button
        className={
          compact ? `save ${active ? "active" : ""}` : "button secondary"
        }
        aria-label={`${active ? "Unsave" : "Save"} ${title}`}
        aria-pressed={active}
        disabled={pending}
        onClick={toggle}
      >
        {compact
          ? active
            ? "♥"
            : "♡"
          : pending
            ? "Saving…"
            : active
              ? "♥ Saved to your list"
              : "♡ Save this item"}
      </button>
      {error && (
        <span className="error save-error" role="alert">
          {error}
        </span>
      )}
    </>
  );
}
