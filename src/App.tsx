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
import { AppShell } from "./ui/common/AppShell";
import { Card } from "./ui/common/Card";
import { PanelGrid } from "./ui/common/PanelGrid";
import { CompoundRegistryPanel } from "./ui/compounds/CompoundRegistryPanel";
import type { CompoundRegistryEntry } from "./ui/compounds/compoundRegistryModel";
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
import { VirtualBodyWorkspaceFrame } from "./ui/VirtualBodyWorkspace";
import { SHARED_BODY_WORKSPACE_EXPLANATION } from "./ui/bodyWorkspaceModel";

export function App() {
  const [appMode, setAppMode] = useState<AppMode>(() => getDefaultAppMode());
  const [compoundRegistryEntries, setCompoundRegistryEntries] = useState<
    CompoundRegistryEntry[]
  >([]);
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
    <AppShell>
      <ContextOfUseBanner />
      <section
        className="aurora-app-shell"
      >
        <header className="aurora-app-header">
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
              color: "var(--aurora-muted)",
              fontSize: "16px",
              lineHeight: 1.6,
            }}
          >
            Educational simulator for deterministic PBPK demonstrations and
            Vimana BPMO-PEtG-ELH nanocarrier candidate planning. Comparator
            materials are supporting baselines only. All views are non-clinical
            and hypothesis-generating only.
          </p>
        </header>

        <Card
          className="aurora-mode-selector"
          aria-label="Simulator mode selection"
        >
          <div style={{ flex: "1 1 260px" }}>
            <h2 style={{ margin: "0 0 4px", fontSize: "17px", lineHeight: 1.3 }}>
              Simulator Mode
            </h2>
          <p style={{ margin: 0, color: "var(--aurora-muted)", fontSize: "14px", lineHeight: 1.45 }}>
            Switch between the small-molecule PBPK simulator and the
            Vimana nanocarrier candidate planning workspace.
          </p>
          <p style={{ margin: "8px 0 0", color: "var(--aurora-muted)", fontSize: "14px", lineHeight: 1.45 }}>
            {SHARED_BODY_WORKSPACE_EXPLANATION}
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
              border: "1px solid var(--aurora-border)",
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
                    borderColor: selected ? "var(--aurora-clinical-blue)" : "transparent",
                    borderRadius: "6px",
                    background: selected ? "#ffffff" : "transparent",
                    color: selected ? "var(--aurora-clinical-blue)" : "var(--aurora-text-primary)",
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
        </Card>

        {appMode === "small-molecule-pbpk" ? (
          <SmallMoleculePbpkView
            compoundRegistryEntries={compoundRegistryEntries}
            onCompoundRegistryEntriesChange={setCompoundRegistryEntries}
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
            compoundRegistryEntries={compoundRegistryEntries}
            onCompoundRegistryEntriesChange={setCompoundRegistryEntries}
            onSimulatorModeChange={setAppMode}
            selectedSimulatorMode={appMode}
          />
        )}
      </section>
    </AppShell>
  );
}

function SmallMoleculePbpkView({
  compoundRegistryEntries,
  onCompoundRegistryEntriesChange,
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
  compoundRegistryEntries: CompoundRegistryEntry[];
  onCompoundRegistryEntriesChange: (entries: CompoundRegistryEntry[]) => void;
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
      <PanelGrid>
        <Card
          aria-labelledby="scientific-scope-title"
        >
          <h2
            id="scientific-scope-title"
            style={{ margin: "0 0 10px", fontSize: "18px", lineHeight: 1.3 }}
          >
            Scientific Scope
          </h2>
          <p style={{ margin: 0, color: "var(--aurora-muted)", fontSize: "15px", lineHeight: 1.55 }}>
            Uses educational 70 kg adult defaults, a simplified
            five-compartment PBPK model, and a deterministic fixed-step RK4
            solver. This model is not clinically validated.
          </p>
        </Card>

        <Card
          aria-labelledby="benchmark-notes-title"
        >
          <h2
            id="benchmark-notes-title"
            style={{ margin: "0 0 10px", fontSize: "18px", lineHeight: 1.3 }}
          >
            Benchmark Notes
          </h2>
          <p style={{ margin: 0, color: "var(--aurora-muted)", fontSize: "15px", lineHeight: 1.55 }}>
            Acetaminophen, midazolam, and warfarin are the starter MVP-3
            educational benchmarks. MVP-12 expands the teaching panel, and its
            broad targets are for software validation, not medical prediction.
          </p>
        </Card>

        <ModelConfidencePanel />
      </PanelGrid>
      <div className="aurora-divider" />

      <Card
        aria-label="Benchmark panel selection"
        className="aurora-mode-selector"
      >
        <div style={{ flex: "1 1 260px" }}>
          <h2 style={{ margin: "0 0 4px", fontSize: "17px", lineHeight: 1.3 }}>
            Benchmark Dataset
          </h2>
          <p style={{ margin: 0, color: "var(--aurora-muted)", fontSize: "14px", lineHeight: 1.45 }}>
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
            border: "1px solid var(--aurora-border)",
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
                  borderColor: selected ? "var(--aurora-clinical-blue)" : "transparent",
                  borderRadius: "6px",
                  background: selected ? "#ffffff" : "transparent",
                  color: selected ? "var(--aurora-clinical-blue)" : "var(--aurora-text-primary)",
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
      </Card>

      <VirtualBodyWorkspaceFrame bodyWorkspaceMode="small-molecule-pbpk">
        <CompoundRegistryPanel
          entries={compoundRegistryEntries}
          onEntriesChange={onCompoundRegistryEntriesChange}
        />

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
      </VirtualBodyWorkspaceFrame>
    </>
  );
}
