import { describe, expect, it } from "vitest";
import {
  appModeOptions,
  getDatasetResetState,
  getDefaultAppMode,
  getDefaultSelectedBenchmarkId,
} from "./selectionModel";

describe("selection model", () => {
  it("defaults the top-level mode to Small Molecule PBPK", () => {
    expect(getDefaultAppMode()).toBe("small-molecule-pbpk");
  });

  it("uses the Vimana-first nanocarrier mode label", () => {
    expect(appModeOptions.map((option) => option.label)).toEqual([
      "Small Molecule PBPK",
      "Vimana Nanocarrier Candidate",
    ]);
  });

  it("resets MVP-3 selection to the first compound in that dataset", () => {
    expect(getDefaultSelectedBenchmarkId("mvp-3")).toBe(
      "mvp-acetaminophen-oral-1000mg",
    );
  });

  it("resets MVP-12 selection to the first compound in that dataset", () => {
    expect(getDefaultSelectedBenchmarkId("mvp-12")).toBe(
      "mvp-atenolol-oral-50mg",
    );
  });

  it("resets selected compound and simulation time when changing datasets", () => {
    expect(getDatasetResetState("mvp-12")).toEqual({
      selectedBenchmarkId: "mvp-atenolol-oral-50mg",
      simulationTimeH: 0,
    });
    expect(getDatasetResetState("mvp-3").simulationTimeH).toBe(0);
  });
});
