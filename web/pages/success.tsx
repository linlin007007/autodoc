export default function Success() {
  return (
    <div style={{ textAlign: "center", padding: "120px 24px", maxWidth: 600, margin: "0 auto" }}>
      <div style={{ fontSize: 64, marginBottom: 24 }}>🎉</div>
      <h1 style={{ fontSize: 36, fontWeight: 700, marginBottom: 16, color: "#fff" }}>Payment Successful!</h1>
      <p style={{ color: "#a1a1aa", marginBottom: 32 }}>
        Welcome to AutoDoc Pro. You'll receive a confirmation email shortly.
      </p>
      <div style={{ background: "#18181b", borderRadius: 12, padding: 24, border: "1px solid #27272a" }}>
        <h3 style={{ color: "#fff", marginBottom: 12 }}>Next Steps</h3>
        <ol style={{ textAlign: "left", color: "#a1a1aa", lineHeight: 2 }}>
          <li>Install CLI: <code style={{ background: "#27272a", padding: "2px 8px", borderRadius: 4 }}>npm install -g autodoc-cli</code></li>
          <li>Run: <code style={{ background: "#27272a", padding: "2px 8px", borderRadius: 4 }}>autodoc init && autodoc generate</code></li>
          <li>Check your <code style={{ background: "#27272a", padding: "2px 8px", borderRadius: 4 }}>./docs/</code> folder</li>
        </ol>
      </div>
    </div>
  );
}
