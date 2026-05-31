import { runMvpValidationPanel } from "./benchmarks/validationRunner";
import { ContextOfUseBanner } from "./ui/ContextOfUseBanner";
import { ValidationDashboard } from "./ui/ValidationDashboard";

const validationResults = runMvpValidationPanel();

export function App() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#eef2f5",
        color: "#1f2937",
        fontFamily:
          "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif",
      }}
    >
      <ContextOfUseBanner />
      <section
        style={{
          maxWidth: "1120px",
          margin: "0 auto",
          padding: "36px 20px 48px",
        }}
      >
        <header style={{ marginBottom: "24px" }}>
          <h1
            style={{
              margin: "0 0 10px",
              fontSize: "34px",
              lineHeight: 1.15,
              letterSpacing: 0,
            }}
          >
            Aurora Virtual Human Twin
          </h1>
          <p
            style={{
              maxWidth: "780px",
              margin: 0,
              color: "#475569",
              fontSize: "16px",
              lineHeight: 1.6,
            }}
          >
            Sprint 1 status: the deterministic headless PBPK validation core is
            wired into this demo view using the three starter educational
            benchmarks.
          </p>
        </header>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "16px",
            marginBottom: "20px",
          }}
        >
          <section
            aria-labelledby="scientific-scope-title"
            style={{
              background: "#ffffff",
              border: "1px solid #d8dee6",
              borderRadius: "8px",
              padding: "18px 20px",
              boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
            }}
          >
            <h2
              id="scientific-scope-title"
              style={{ margin: "0 0 10px", fontSize: "18px", lineHeight: 1.3 }}
            >
              Scientific Scope
            </h2>
            <p style={{ margin: 0, color: "#475569", fontSize: "15px", lineHeight: 1.55 }}>
              Uses educational 70 kg adult defaults, a simplified
              five-compartment PBPK model, and a deterministic fixed-step RK4
              solver. This model is not clinically validated.
            </p>
          </section>

          <section
            aria-labelledby="benchmark-notes-title"
            style={{
              background: "#ffffff",
              border: "1px solid #d8dee6",
              borderRadius: "8px",
              padding: "18px 20px",
              boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
            }}
          >
            <h2
              id="benchmark-notes-title"
              style={{ margin: "0 0 10px", fontSize: "18px", lineHeight: 1.3 }}
            >
              Benchmark Notes
            </h2>
            <p style={{ margin: 0, color: "#475569", fontSize: "15px", lineHeight: 1.55 }}>
              Acetaminophen, midazolam, and warfarin are starter educational
              benchmarks. Broad targets are used for software validation, not
              medical prediction.
            </p>
          </section>
        </div>

        <ValidationDashboard results={validationResults} />
      </section>
    </main>
  );
}
