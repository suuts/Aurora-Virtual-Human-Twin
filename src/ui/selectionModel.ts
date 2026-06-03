import { getBenchmarkPanel, type BenchmarkPanelId } from "../benchmarks/mvpPanel";

export type AppMode = "small-molecule-pbpk" | "materials-atlas";

export const appModeOptions: Array<{
  description: string;
  id: AppMode;
  label: string;
}> = [
  {
    id: "small-molecule-pbpk",
    label: "Small Molecule PBPK",
    description:
      "Educational PBPK benchmark simulator with synchronized exposure views.",
  },
  {
    id: "materials-atlas",
    label: "Vimana Nanocarrier Candidate",
    description:
      "BPMO-PEtG-ELH candidate planning workspace with comparator materials kept as reference baselines.",
  },
];

export interface DatasetResetState {
  selectedBenchmarkId: string | null;
  simulationTimeH: number;
}

export function getDefaultAppMode(): AppMode {
  return "small-molecule-pbpk";
}

export function getDefaultSelectedBenchmarkId(
  panelId: BenchmarkPanelId,
): string | null {
  return getBenchmarkPanel(panelId)[0]?.id ?? null;
}

export function getDatasetResetState(panelId: BenchmarkPanelId): DatasetResetState {
  return {
    selectedBenchmarkId: getDefaultSelectedBenchmarkId(panelId),
    simulationTimeH: 0,
  };
}
