"use client";
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "Arial", padding: 40 }}>
        <h1>CampusFind is temporarily unavailable.</h1>
        <p>Please try again shortly. No technical details are exposed here.</p>
        <button onClick={reset}>Try again</button>
      </body>
    </html>
  );
}
