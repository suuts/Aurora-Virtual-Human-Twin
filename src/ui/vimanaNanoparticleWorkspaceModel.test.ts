import { describe, expect, it } from "vitest";
import {
  getDefaultVimanaNanoparticleWorkspaceState,
  getVimanaNanoparticleWorkspaceSearchText,
  selectVimanaNanoparticleWorkspaceLayer,
  selectVimanaNanoparticleWorkspaceTab,
  vimanaNanoparticleWorkspaceTabs,
} from "./vimanaNanoparticleWorkspaceModel";

describe("vimana nanoparticle workspace model", () => {
  it("defaults to Particle Overview", () => {
    expect(getDefaultVimanaNanoparticleWorkspaceState().selectedTabId).toBe(
      "particle-overview",
    );
  });

  it("switching tabs preserves selected layer", () => {
    const state = selectVimanaNanoparticleWorkspaceLayer(
      getDefaultVimanaNanoparticleWorkspaceState(),
      "petg-gate",
    );
    const switched = selectVimanaNanoparticleWorkspaceTab(
      state,
      "particle-prototype-3d",
    );

    expect(switched.selectedLayerId).toBe("petg-gate");
    expect(switched.selectedTabId).toBe("particle-prototype-3d");
  });

  it("exposes all workspace tabs", () => {
    expect(vimanaNanoparticleWorkspaceTabs.map((tab) => tab.label)).toEqual([
      "Particle Overview",
      "2D Particle Schematic",
      "3D Particle Prototype",
      "Architecture Map",
      "Traceability Matrix",
      "Model Asset Registry",
    ]);
  });

  it("search text includes cautious status strip language", () => {
    const searchText = getVimanaNanoparticleWorkspaceSearchText().toLowerCase();

    expect(searchText).toContain("theoretical only");
    expect(searchText).toContain("not synthesized");
    expect(searchText).toContain("not characterized");
    expect(searchText).toContain("not experimentally validated");
    expect(searchText).toContain("not clinical");
    expect(searchText).not.toContain("clinically validated for");
  });
});
