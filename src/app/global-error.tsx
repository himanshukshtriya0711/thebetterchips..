"use client";

/** The last resort, when even the frame around the pages breaks. It can't count on any styles or fonts being there. */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  const button = { padding: "14px 24px", border: 0, borderRadius: 99, background: "#141212", color: "#ffc20e", font: "600 18px sans-serif", cursor: "pointer" };
  return (
    <html lang="en">
      <body style={{ display: "grid", placeContent: "center", justifyItems: "center", gap: 18, minHeight: "100svh", margin: 0, padding: 24, background: "#ffc20e", color: "#141212", font: "18px/1.4 sans-serif", textAlign: "center" }}>
        <title>The Better Chips</title>
        <h1 style={{ margin: 0 }}>The site didn’t load</h1>
        <p style={{ margin: 0 }}>Something broke on our side. Try again in a moment.</p>
        <button type="button" style={button} onClick={() => retry()}>Try again</button>
      </body>
    </html>
  );
}
