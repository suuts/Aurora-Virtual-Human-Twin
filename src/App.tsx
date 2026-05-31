import { useMemo, useState } from "react";
import {
  benchmarkPanelOptions,
  type BenchmarkPanelId,
} from "./benchmarks/mvpPanel";
import { runBenchmarkPanel } from "./benchmarks/validationRunner";
import { ContextOfUseBanner } from "./ui/ContextOfUseBanner";
import { ValidationDashboard } from "./ui/ValidationDashboard";

export function App() {
  const [selectedPanelId, setSelectedPanelId] =
    useState<BenchmarkPanelId>("mvp-3");
  const validationResults = useMemo(
    () => runBenchmarkPanel(selectedPanelId),
    [selectedPanelId],
  );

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
            wired into this demo view. Sprint 2 adds selectable educational
            benchmark panels while keeping the model transparent and
            non-clinical.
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
              Acetaminophen, midazolam, and warfarin are the starter MVP-3
              educational benchmarks. MVP-12 expands the teaching panel, and
              its broad targets are for software validation, not medical
              prediction.
            </p>
          </section>
        </div>

        <section
          aria-label="Benchmark panel selection"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            marginBottom: "18px",
            padding: "14px",
            background: "#ffffff",
            border: "1px solid #d8dee6",
            borderRadius: "8px",
            boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
            flexWrap: "wrap",
          }}
        >
          <div>
            <h2 style={{ margin: "0 0 4px", fontSize: "17px", lineHeight: 1.3 }}>
              Benchmark Dataset
            </h2>
            <p style={{ margin: 0, color: "#64748b", fontSize: "14px", lineHeight: 1.45 }}>
              Choose which educational validation panel to run in this static
              demo view.
            </p>
          </div>
          <div
            role="group"
            aria-label="Benchmark dataset"
            style={{
              display: "inline-flex",
              gap: "6px",
              padding: "4px",
              background: "#edf2f7",
              border: "1px solid #d8dee6",
              borderRadius: "8px",
              flexWrap: "wrap",
            }}
          >
            {benchmarkPanelOptions.map((option) => {
              const selected = option.id === selectedPanelId;

              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  title={option.description}
                  onClick={() => setSelectedPanelId(option.id)}
                  style={{
                    border: "1px solid",
                    borderColor: selected ? "#2563eb" : "transparent",
                    borderRadius: "6px",
                    background: selected ? "#ffffff" : "transparent",
                    color: selected ? "#1d4ed8" : "#334155",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: 750,
                    padding: "8px 12px",
                    boxShadow: selected
                      ? "0 2px 8px rgba(37, 99, 235, 0.14)"
                      : "none",
                  }}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </section>

        <ValidationDashboard results={validationResults} />
      </section>
    </main>
  );
}
