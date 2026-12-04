"use client";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container page-section">
      <div className="empty">
        <h1>We couldn’t load this page.</h1>
        <p>
          Please check your connection and try again. Your saved information has
          not been changed.
        </p>
        <button className="button" onClick={reset}>
          Try again
        </button>
      </div>
    </div>
  );
}
