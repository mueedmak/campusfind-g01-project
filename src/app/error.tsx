"use client";
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="container page-section">
      <h1>We couldn’t connect right now.</h1>
      <p>
        Please try again shortly. If this continues, contact the campus team.
      </p>
      <button className="button" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
