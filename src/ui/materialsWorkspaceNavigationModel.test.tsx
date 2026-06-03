import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MaterialsAtlasView } from "./MaterialsAtlasView";
import { VimanaTestHarnessPanel } from "./VimanaTestHarnessPanel";
import {
  collapseAllMaterialsWorkspaceSections,
  expandAllMaterialsWorkspaceSections,
  getDefaultMaterialsWorkspaceExpansionState,
  materialsWorkspaceNavigationItems,
  toggleMaterialsWorkspaceSection,
} from "./materialsWorkspaceNavigationModel";
import {
  getDefaultVimanaGateStatuses,
  type VimanaGateStatusMap,
} from "./vimanaHarnessModel";

describe("materials atlas workspace navigation", () => {
  it("renders all major workspace navigation links", () => {
    const html = renderToStaticMarkup(<MaterialsAtlasView />);

    expect(html).toContain("Workspace Navigation");
    for (const item of materialsWorkspaceNavigationItems) {
      expect(html).toContain(`href="#${item.id}"`);
      expect(html).toContain(item.label);
    }
  });

  it("sets default expanded and collapsed sections", () => {
    const state = getDefaultMaterialsWorkspaceExpansionState();

    expect(state["virtual-body-workspace"]).toBe(true);
    expect(state["vimana-candidate-overview"]).toBe(true);
    expect(state["materials-atlas"]).toBe(true);
    expect(state["selected-material-detail"]).toBe(true);
    expect(state["nanocarrier-parameter-pack"]).toBe(true);
    expect(state["vimana-nanoparticle-workspace"]).toBe(true);
    expect(state["vimana-candidate-harness"]).toBe(true);
    expect(state["gen7-validation-ladder"]).toBe(true);
    expect(state["evidence-input-schema"]).toBe(false);
    expect(state["evidence-json-import-export"]).toBe(false);
    expect(state["evidence-quality-rubric"]).toBe(false);
    expect(state["claims-ledger-audit"]).toBe(false);
    expect(state["release-readiness-safety-audit"]).toBe(false);
    expect(state["local-data-privacy-reset"]).toBe(false);
    expect(state["session-save-review-bundle"]).toBe(false);
    expect(state["review-report-export"]).toBe(false);
  });

  it("expand all opens every workspace section", () => {
    const state = expandAllMaterialsWorkspaceSections();

    expect(Object.values(state).every(Boolean)).toBe(true);
  });

  it("collapse all closes every workspace section", () => {
    const state = collapseAllMaterialsWorkspaceSections();

    expect(Object.values(state).every((expanded) => !expanded)).toBe(true);
  });

  it("toggle helper changes a single section", () => {
    const state = getDefaultMaterialsWorkspaceExpansionState();
    const toggled = toggleMaterialsWorkspaceSection(state, "materials-atlas");

    expect(toggled["materials-atlas"]).toBe(false);
    expect(toggled["selected-material-detail"]).toBe(
      state["selected-material-detail"],
    );
  });

  it("collapsed sections keep selected material content mounted", () => {
    const html = renderToStaticMarkup(
      <MaterialsAtlasView
        initialWorkspaceExpansion={collapseAllMaterialsWorkspaceSections()}
      />,
    );

    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("Classical SBA-15 / MCM-41");
    expect(html).toContain("historical ordered-porosity baseline");
  });

  it("collapsed harness keeps manual gate statuses mounted", () => {
    const statuses: VimanaGateStatusMap = {
      ...getDefaultVimanaGateStatuses(),
      "Gate 1: Physicochemical assembly identity": "Pass",
    };
    const html = renderToStaticMarkup(
      <VimanaTestHarnessPanel
        gateStatuses={statuses}
        workspaceExpansion={collapseAllMaterialsWorkspaceSections()}
      />,
    );

    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain(
      "Checkpoint 1 - Assembly identity and colloidal definition",
    );
    expect(html).toContain("Pass");
  });

  it("renders accessible collapse controls with aria-expanded values", () => {
    const html = renderToStaticMarkup(<MaterialsAtlasView />);

    expect(html).toContain("Expand all");
    expect(html).toContain("Collapse all");
    expect(html).toContain('aria-label="Collapse Comparator Library"');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-label="Expand Evidence Input Schema"');
    expect(html).toContain('aria-expanded="false"');
  });

  it("frames Vimana as the main candidate before the comparator library", () => {
    const html = renderToStaticMarkup(<MaterialsAtlasView />);

    expect(html).toContain("Vimana Candidate Overview");
    expect(html).toContain("BPMO-PEtG-ELH");
    expect(html).toContain("Comparator Library");
    expect(html).toContain(
      "comparator library contains baseline and alternative material families",
    );
    expect(html.indexOf("Vimana Candidate Overview")).toBeLessThan(
      html.indexOf("Comparator Library"),
    );
  });
});
