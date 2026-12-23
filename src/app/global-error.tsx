"use client";

/** Last safety net: the page frame itself broke, so this brings its own html, body and styles. */
export default function GlobalError() {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#09090b", color: "#fafafa", font: "16px/1.5 system-ui, sans-serif", textAlign: "center" }}>
        <main style={{ padding: 24 }}>
          <h1 style={{ fontSize: 28, margin: "0 0 8px" }}>Billu Class did not open</h1>
          <p style={{ margin: "0 0 20px", opacity: 0.8 }}>Your saved progress is safe.</p>
          <button type="button" onClick={() => window.location.reload()} style={{ border: 0, borderRadius: 999, padding: "12px 22px", font: "inherit", fontWeight: 600, background: "#fb923c", color: "#18181b", cursor: "pointer" }}>Reload the page</button>
        </main>
      </body>
    </html>
  );
}
