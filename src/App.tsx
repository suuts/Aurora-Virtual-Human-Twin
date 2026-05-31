import { useEffect, useMemo, useState } from "react";
import {
  benchmarkPanelOptions,
  getBenchmarkPanel,
  type BenchmarkPanelId,
  mvpCompoundDefinitions,
} from "./benchmarks/mvpPanel";
import { runBenchmarkPanel } from "./benchmarks/validationRunner";
import type {
  BenchmarkDefinition,
  BenchmarkRunResult,
  CompoundDefinition,
} from "./core/pbpkTypes";
import { CompoundDetailPanel } from "./ui/CompoundDetailPanel";
import { ContextOfUseBanner } from "./ui/ContextOfUseBanner";
import { MaterialsAtlasView } from "./ui/MaterialsAtlasView";
import { ModelConfidencePanel } from "./ui/ModelConfidencePanel";
import {
  appModeOptions,
  getDatasetResetState,
  getDefaultAppMode,
  type AppMode,
} from "./ui/selectionModel";
import { ValidationDashboard } from "./ui/ValidationDashboard";

export function App() {
  const [appMode, setAppMode] = useState<AppMode>(() => getDefaultAppMode());
  const [selectedPanelId, setSelectedPanelId] =
    useState<BenchmarkPanelId>("mvp-3");
  const validationResults = useMemo(
    () => runBenchmarkPanel(selectedPanelId),
    [selectedPanelId],
  );
  const selectedBenchmarks = useMemo(
    () => getBenchmarkPanel(selectedPanelId),
    [selectedPanelId],
  );
  const selectedPanelOption =
    benchmarkPanelOptions.find((option) => option.id === selectedPanelId) ??
    benchmarkPanelOptions[0];
  const [selectedBenchmarkId, setSelectedBenchmarkId] = useState<string | null>(
    () => getDatasetResetState("mvp-3").selectedBenchmarkId,
  );
  const selectedResult =
    validationResults.find((result) => result.benchmarkId === selectedBenchmarkId) ??
    validationResults[0] ??
    null;
  const selectedBenchmark =
    selectedBenchmarks.find(
      (benchmark) => benchmark.id === selectedResult?.benchmarkId,
    ) ??
    selectedBenchmarks[0] ??
    null;
  const selectedCompound = selectedResult
    ? mvpCompoundDefinitions[selectedResult.compoundId]
    : undefined;

  useEffect(() => {
    setSelectedBenchmarkId(getDatasetResetState(selectedPanelId).selectedBenchmarkId);
  }, [selectedPanelId]);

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
          width: "min(1120px, calc(100% - 32px))",
          margin: "0 auto",
          padding: "32px 0 44px",
        }}
      >
        <header style={{ marginBottom: "24px" }}>
          <h1
            style={{
              margin: "0 0 10px",
              fontSize: "32px",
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
            Educational simulator for deterministic PBPK demonstrations and
            qualitative nanocarrier materials-atlas triage. All views are
            non-clinical and hypothesis-generating only.
          </p>
        </header>

        <section
          aria-label="Simulator mode selection"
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
          <div style={{ flex: "1 1 260px" }}>
            <h2 style={{ margin: "0 0 4px", fontSize: "17px", lineHeight: 1.3 }}>
              Simulator Mode
            </h2>
            <p style={{ margin: 0, color: "#64748b", fontSize: "14px", lineHeight: 1.45 }}>
              Switch between the small-molecule PBPK simulator and the
              qualitative materials-atlas prototype.
            </p>
          </div>
          <div
            role="group"
            aria-label="Simulator mode"
            style={{
              display: "inline-flex",
              gap: "6px",
              padding: "4px",
              background: "#edf2f7",
              border: "1px solid #d8dee6",
              borderRadius: "8px",
              flex: "1 1 320px",
              flexWrap: "wrap",
            }}
          >
            {appModeOptions.map((option) => {
              const selected = option.id === appMode;

              return (
                <button
                  key={option.id}
                  type="button"
                  aria-label={`Select simulator mode: ${option.label}`}
                  aria-pressed={selected}
                  title={option.description}
                  onClick={() => setAppMode(option.id)}
                  style={{
                    border: "1px solid",
                    borderColor: selected ? "#2563eb" : "transparent",
                    borderRadius: "6px",
                    background: selected ? "#ffffff" : "transparent",
                    color: selected ? "#1d4ed8" : "#334155",
                    cursor: "pointer",
                    flex: "1 1 190px",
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

        {appMode === "small-molecule-pbpk" ? (
          <SmallMoleculePbpkView
            selectedBenchmarkId={selectedBenchmarkId}
            selectedBenchmark={selectedBenchmark}
            selectedCompound={selectedCompound}
            selectedPanelId={selectedPanelId}
            selectedPanelLabel={selectedPanelOption.label}
            selectedResult={selectedResult}
            setSelectedBenchmarkId={setSelectedBenchmarkId}
            setSelectedPanelId={setSelectedPanelId}
            validationResults={validationResults}
          />
        ) : (
          <MaterialsAtlasView
            onSimulatorModeChange={setAppMode}
            selectedSimulatorMode={appMode}
          />
        )}
      </section>
    </main>
  );
}

function SmallMoleculePbpkView({
  selectedBenchmark,
  selectedBenchmarkId,
  selectedCompound,
  selectedPanelId,
  selectedPanelLabel,
  selectedResult,
  setSelectedBenchmarkId,
  setSelectedPanelId,
  validationResults,
}: {
  selectedBenchmark: BenchmarkDefinition | null;
  selectedBenchmarkId: string | null;
  selectedCompound: CompoundDefinition | undefined;
  selectedPanelId: BenchmarkPanelId;
  selectedPanelLabel: string;
  selectedResult: BenchmarkRunResult | null;
  setSelectedBenchmarkId: (benchmarkId: string) => void;
  setSelectedPanelId: (panelId: BenchmarkPanelId) => void;
  validationResults: BenchmarkRunResult[];
}) {
  return (
    <>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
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
            educational benchmarks. MVP-12 expands the teaching panel, and its
            broad targets are for software validation, not medical prediction.
          </p>
        </section>

        <ModelConfidencePanel />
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
        <div style={{ flex: "1 1 260px" }}>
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
            flex: "1 1 260px",
            flexWrap: "wrap",
          }}
        >
          {benchmarkPanelOptions.map((option) => {
            const selected = option.id === selectedPanelId;

            return (
              <button
                key={option.id}
                type="button"
                aria-label={`Select benchmark dataset: ${option.label}`}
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
                  flex: "1 1 150px",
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

      <div style={{ display: "grid", gap: "18px" }}>
        <ValidationDashboard
          onSelectResult={(result) => setSelectedBenchmarkId(result.benchmarkId)}
          results={validationResults}
          selectedBenchmarkId={selectedResult?.benchmarkId ?? selectedBenchmarkId ?? undefined}
        />

        {selectedResult && selectedBenchmark ? (
          <CompoundDetailPanel
            benchmark={selectedBenchmark}
            compound={selectedCompound}
            datasetName={selectedPanelLabel}
            result={selectedResult}
          />
        ) : null}
      </div>
    </>
  );
}
