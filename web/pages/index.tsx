import { useState } from "react";

const PLANS = [
  { id: "free", name: "Free", price: "$0", desc: "For personal projects", features: ["100 files/month", "Basic README gen", "Open source CLI"], cta: "Get Started", href: "https://github.com" },
  { id: "pro", name: "Pro", price: "$19", period: "/mo", desc: "For developers & teams", features: ["Unlimited files", "API docs generation", "CI/CD integration", "Priority support", "Private repos"], cta: "Subscribe", priceId: "price_pro_monthly" },
  { id: "team", name: "Team", price: "$49", period: "/mo", desc: "For organizations", features: ["Everything in Pro", "Team dashboard", "Custom templates", "SSO", "SLA"], cta: "Subscribe", priceId: "price_team_monthly" },
];

export default function Home() {
  const [loading, setLoading] = useState<string | null>(null);

  const handleCheckout = async (priceId: string) => {
    setLoading(priceId);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
    } catch (e) {
      alert("Checkout failed. Try again.");
    }
    setLoading(null);
  };

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px" }}>
      <nav style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "24px 0" }}>
        <span style={{ fontSize: 24, fontWeight: 700, color: "#fff" }}>AutoDoc</span>
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          <a href="#features">Features</a>
          <a href="#pricing">Pricing</a>
          <a href="https://github.com" target="_blank" rel="noopener" style={{ background: "#fff", color: "#0a0a0b", padding: "8px 20px", borderRadius: 8, fontWeight: 600, textDecoration: "none" }}>
            GitHub ↗
          </a>
        </div>
      </nav>

      <section style={{ textAlign: "center", padding: "100px 0 60px" }}>
        <h1 style={{ fontSize: 56, fontWeight: 800, color: "#fff", maxWidth: 800, margin: "0 auto 20px", lineHeight: 1.1 }}>
          AI That Documents Your Code<br />So You Don't Have To
        </h1>
        <p style={{ fontSize: 18, color: "#a1a1aa", maxWidth: 600, margin: "0 auto 40px" }}>
          AutoDoc reads your codebase and generates beautiful README, API docs, and changelogs—powered by AI. Works with any language.
        </p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
          <code style={{ background: "#1a1a1c", padding: "12px 24px", borderRadius: 8, fontSize: 16, border: "1px solid #333" }}>
            npx autodoc generate
          </code>
          <a href="#pricing" style={{ background: "#60a5fa", color: "#fff", padding: "12px 28px", borderRadius: 8, fontWeight: 600 }}>
            See Pricing
          </a>
        </div>
      </section>

      <section id="features" style={{ padding: "60px 0" }}>
        <h2 style={{ fontSize: 36, fontWeight: 700, textAlign: "center", marginBottom: 48, color: "#fff" }}>Features</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
          {[
            { title: "Multi-Language", desc: "Supports TS, JS, Python, Go, Rust, Java, and more" },
            { title: "Smart README", desc: "Generates comprehensive README from your code structure" },
            { title: "API Docs", desc: "Per-file API documentation with signatures and examples" },
            { title: "CLI First", desc: "Works offline, integrates into any CI/CD pipeline" },
            { title: "Open Source", desc: "MIT licensed. Core CLI is free and open on GitHub" },
            { title: "Cloud Sync", desc: "Pro plan: hosted dashboard, team collaboration, CI integration" },
          ].map(f => (
            <div key={f.title} style={{ background: "#18181b", borderRadius: 12, padding: 28, border: "1px solid #27272a" }}>
              <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 8, color: "#fff" }}>{f.title}</h3>
              <p style={{ color: "#a1a1aa" }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="pricing" style={{ padding: "60px 0 100px" }}>
        <h2 style={{ fontSize: 36, fontWeight: 700, textAlign: "center", marginBottom: 48, color: "#fff" }}>Simple Pricing</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24, maxWidth: 960, margin: "0 auto" }}>
          {PLANS.map(p => (
            <div key={p.id} style={{ background: p.id === "pro" ? "#1e293b" : "#18181b", borderRadius: 12, padding: 32, border: p.id === "pro" ? "2px solid #60a5fa" : "1px solid #27272a", position: "relative" }}>
              {p.id === "pro" && <span style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", background: "#60a5fa", color: "#fff", padding: "4px 16px", borderRadius: 20, fontSize: 12, fontWeight: 600 }}>POPULAR</span>}
              <h3 style={{ fontSize: 24, fontWeight: 600, marginBottom: 4, color: "#fff" }}>{p.name}</h3>
              <p style={{ color: "#a1a1aa", marginBottom: 16 }}>{p.desc}</p>
              <div style={{ fontSize: 40, fontWeight: 800, color: "#fff", marginBottom: 20 }}>
                {p.price}<span style={{ fontSize: 16, fontWeight: 400, color: "#a1a1aa" }}>{p.period || ""}</span>
              </div>
              <ul style={{ listStyle: "none", marginBottom: 28, minHeight: 160 }}>
                {p.features.map(f => <li key={f} style={{ padding: "6px 0", color: "#d4d4d8" }}>✓ {f}</li>)}
              </ul>
              {p.href ? (
                <a href={p.href} target="_blank" rel="noopener" style={{ display: "block", textAlign: "center", background: "#27272a", color: "#fff", padding: "12px 0", borderRadius: 8, fontWeight: 600 }}>
                  {p.cta}
                </a>
              ) : (
                <button onClick={() => handleCheckout(p.priceId!)} disabled={!!loading} style={{ width: "100%", background: "#60a5fa", color: "#fff", border: "none", padding: "12px 0", borderRadius: 8, fontWeight: 600, fontSize: 16, cursor: "pointer" }}>
                  {loading === p.priceId ? "Loading..." : p.cta}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <footer style={{ borderTop: "1px solid #27272a", padding: "24px 0", color: "#71717a", textAlign: "center" }}>
        © {new Date().getFullYear()} AutoDoc. MIT License.
      </footer>
    </div>
  );
}
