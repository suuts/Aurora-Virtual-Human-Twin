import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { VimanaTestHarnessPanel } from "./VimanaTestHarnessPanel";
import {
  evaluateVimanaDecision,
  getDefaultVimanaGateStatuses,
  getUniformVimanaGateStatuses,
  getVimanaHarness,
  getVimanaHarnessSearchText,
  resetVimanaGateStatuses,
  type VimanaGateStatusMap,
} from "./vimanaHarnessModel";

describe("Vimana candidate test harness", () => {
  it("renders the dedicated harness panel with all three architecture layers", () => {
    const html = renderToStaticMarkup(<VimanaTestHarnessPanel />);

    expect(html).toContain("Vimana Validation Checkpoints");
    expect(html).toContain("BPMO core");
    expect(html).toContain("PEtG / self-immolative lysis gate");
    expect(html).toContain("ELH biomimetic hull");
  });

  it("defines all five Vimana validation checkpoints with Not evaluated default status", () => {
    const harness = getVimanaHarness();

    expect(harness.gates.map((gate) => gate.displayName)).toEqual([
      "Checkpoint 1 - Assembly identity and colloidal definition",
      "Checkpoint 2 - Gate stability, leakage, and triggered-release fidelity",
      "Checkpoint 3 - Core degradation and terminal-product identity",
      "Checkpoint 4 - Biological interface and cellular handling",
      "Checkpoint 5 - Material-fate recovery and mass-balance accounting",
    ]);
    expect(harness.gates.map((gate) => gate.name)).toEqual([
      "Gate 1: Physicochemical assembly identity",
      "Gate 2: Gate stability and trigger fidelity",
      "Gate 3: Core degradation and product identity",
      "Gate 4: Biological interface and cellular handling",
      "Gate 5: Fluxus mass-balance recovery",
    ]);
    expect(harness.gates.every((gate) => gate.status === "Not evaluated")).toBe(
      true,
    );
  });

  it("includes required assay planning labels without fake outcome data", () => {
    const harness = getVimanaHarness();

    expect(harness.assayExamples).toEqual([
      "DLS",
      "NTA",
      "zeta potential",
      "cryo-TEM / TEM",
      "nitrogen sorption",
      "FTIR / XPS",
      "TGA",
      "payload loading/recovery",
      "baseline leakage assay",
      "trigger-release assay",
      "release kinetics",
      "ICP-MS / ICP-OES silicon tracking",
      "LC-MS/MS gate-product tracking",
      "inactive/non-cleavable gate control",
      "no-gate comparator",
      "degradation-product identity",
      "soluble silicon species tracking",
      "residual particulate material accounting",
      "oxalate/glyoxylate burden checks where relevant",
      "protein corona assessment",
      "complement activation",
      "cytokine panel",
      "hemolysis",
      "macrophage uptake screen",
      "FRET lipid-mixing assay",
      "content-mixing assay",
      "aggregation versus fusion controls",
      "blood persistence",
      "urine recovery",
      "fecal/hepatobiliary recovery",
      "liver/spleen/macrophage-rich retention",
      "kidney/renal-boundary burden",
      "residual tissue burden",
      "unaccounted material",
      "mass-balance recovery",
    ]);
    expect(getVimanaHarnessSearchText()).not.toMatch(/\b\d+(?:\.\d+)?\s*%/);
  });

  it("includes required controls and failure criteria", () => {
    const harness = getVimanaHarness();

    expect(harness.controlsRequired).toContain(
      "Classical SBA-15 / MCM-41 persistence baseline",
    );
    expect(harness.failureCriteria).toContain("premature gate leakage");
    expect(harness.failureCriteria).toContain("poor material mass-balance recovery");
  });

  it("defaults the final decision to no decision and avoids clinical validation claims", () => {
    const harness = getVimanaHarness();
    const searchText = getVimanaHarnessSearchText().toLowerCase();

    expect(harness.decisionDefault).toBe("Not evaluated / no decision");
    expect(harness.decisionOptions).toEqual([
      "Advance",
      "Redesign",
      "Return to Atlas",
    ]);
    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("clinical validation");
    expect(searchText).not.toContain("validated for clinical");
  });

  it("defaults interactive gate statuses to Not evaluated", () => {
    const harness = getVimanaHarness();
    const statuses = getDefaultVimanaGateStatuses(harness.gates);

    expect(Object.values(statuses)).toEqual([
      "Not evaluated",
      "Not evaluated",
      "Not evaluated",
      "Not evaluated",
      "Not evaluated",
    ]);
    expect(evaluateVimanaDecision(statuses, harness.gates).decision).toBe(
      "No decision — incomplete evidence",
    );
  });

  it("calculates Advance when all five gates pass", () => {
    const harness = getVimanaHarness();
    const result = evaluateVimanaDecision(
      getUniformVimanaGateStatuses("Pass", harness.gates),
      harness.gates,
    );

    expect(result.decision).toBe("Advance");
    expect(result.explanation).toBe(
      "All required gates are provisionally marked pass.",
    );
  });

  it("calculates Return to Atlas when any gate fails", () => {
    const harness = getVimanaHarness();
    const statuses = {
      ...getUniformVimanaGateStatuses("Pass", harness.gates),
      "Gate 2: Gate stability and trigger fidelity": "Fail",
    } satisfies VimanaGateStatusMap;

    const result = evaluateVimanaDecision(statuses, harness.gates);

    expect(result.decision).toBe("Return to Atlas");
    expect(result.explanation).toBe(
      "One or more critical failures prevent handoff.",
    );
  });

  it("calculates Redesign for warnings without failures", () => {
    const harness = getVimanaHarness();
    const statuses = {
      ...getUniformVimanaGateStatuses("Pass", harness.gates),
      "Gate 4: Biological interface and cellular handling": "Warn",
    } satisfies VimanaGateStatusMap;

    expect(evaluateVimanaDecision(statuses, harness.gates).decision).toBe(
      "Redesign",
    );
  });

  it("calculates no decision for incomplete evidence without failures", () => {
    const harness = getVimanaHarness();
    const statuses = {
      ...getUniformVimanaGateStatuses("Pass", harness.gates),
      "Gate 5: Fluxus mass-balance recovery": "Not evaluated",
    } satisfies VimanaGateStatusMap;

    expect(evaluateVimanaDecision(statuses, harness.gates).decision).toBe(
      "No decision — incomplete evidence",
    );
  });

  it("warns when Checkpoint 5 is treated as complete before Checkpoint 3 passes", () => {
    const harness = getVimanaHarness();
    const statuses = {
      ...getUniformVimanaGateStatuses("Pass", harness.gates),
      "Gate 3: Core degradation and product identity": "Not evaluated",
      "Gate 5: Fluxus mass-balance recovery": "Pass",
    } satisfies VimanaGateStatusMap;

    expect(evaluateVimanaDecision(statuses, harness.gates).dependencyWarnings).toContain(
      "Checkpoint 5 cannot be treated as complete unless Checkpoint 3 has passed core degradation and terminal-product identity review.",
    );
  });

  it("warns when Checkpoint 4 is treated as complete before Checkpoint 1 passes", () => {
    const harness = getVimanaHarness();
    const statuses = {
      ...getUniformVimanaGateStatuses("Pass", harness.gates),
      "Gate 1: Physicochemical assembly identity": "Fail",
      "Gate 4: Biological interface and cellular handling": "Pass",
    } satisfies VimanaGateStatusMap;

    expect(evaluateVimanaDecision(statuses, harness.gates).dependencyWarnings).toContain(
      "Checkpoint 4 cannot justify biological-interface claims unless Checkpoint 1 has passed assembly identity and colloidal definition review.",
    );
  });

  it("renders and models reset validation statuses back to Not evaluated", () => {
    const harness = getVimanaHarness();
    const html = renderToStaticMarkup(<VimanaTestHarnessPanel />);
    const resetStatuses = resetVimanaGateStatuses(harness.gates);

    expect(html).toContain("Reset validation statuses");
    expect(Object.values(resetStatuses).every((status) => status === "Not evaluated")).toBe(
      true,
    );
  });
});
