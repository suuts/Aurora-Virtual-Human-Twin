import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { VimanaScenarioBuilderPanel } from "./VimanaScenarioBuilderPanel";
import {
  evaluateVimanaDecision,
  getUniformVimanaGateStatuses,
  getVimanaHarness,
  type VimanaGateStatusMap,
} from "./vimanaHarnessModel";
import {
  evaluateVimanaScenario,
  getDefaultVimanaScenarioInputs,
  resetVimanaScenarioInputs,
  type VimanaScenarioInputs,
} from "./vimanaScenarioModel";

describe("Vimana scenario builder", () => {
  it("defaults scenario inputs to Unknown and summary to Incomplete / unknown", () => {
    const defaults = getDefaultVimanaScenarioInputs();
    const result = evaluateVimanaScenario(defaults);

    expect(Object.values(defaults).every((value) => value === "Unknown")).toBe(
      true,
    );
    expect(result.summary).toBe("Incomplete / unknown");
    expect(renderToStaticMarkup(<VimanaScenarioBuilderPanel />)).toContain(
      "Vimana Scenario Builder",
    );
  });

  it("recommends gate stability and trigger-release assays for high leakage risk", () => {
    const result = evaluateVimanaScenario({
      ...getDefaultVimanaScenarioInputs(),
      gateLeakageRisk: "High",
    });

    expect(result.summary).toBe("High concern");
    expect(result.suggestedValidationFocus).toContain(
      "Gate stability / trigger-release assays",
    );
  });

  it("recommends core degradation and silicon tracking for weak BPMO degradation", () => {
    const result = evaluateVimanaScenario({
      ...getDefaultVimanaScenarioInputs(),
      bpmoDegradationConfidence: "Weak",
    });

    expect(result.suggestedValidationFocus).toContain(
      "Core degradation and silicon tracking",
    );
  });

  it("recommends glyoxylate / oxalate burden testing for high oxalate concern", () => {
    const result = evaluateVimanaScenario({
      ...getDefaultVimanaScenarioInputs(),
      oxalateGlyoxylateBurdenConcern: "High",
    });

    expect(result.suggestedValidationFocus).toContain(
      "Glyoxylate / oxalate burden testing",
    );
  });

  it("recommends fusion identity assays for weak ELH fusion confidence", () => {
    const result = evaluateVimanaScenario({
      ...getDefaultVimanaScenarioInputs(),
      elhFusionIdentityConfidence: "Weak",
    });

    expect(result.suggestedValidationFocus).toContain(
      "FRET lipid-mixing, content-mixing, cryo-TEM",
    );
  });

  it("recommends immune-interface and Fluxus follow-up from synthetic concerns", () => {
    const result = evaluateVimanaScenario({
      ...getDefaultVimanaScenarioInputs(),
      comparatorAdvantage: "None",
      immuneInterfaceConcern: "High",
      overallMassBalanceClosureConfidence: "Weak",
    });

    expect(result.suggestedValidationFocus).toContain(
      "Complement, cytokine, hemolysis, macrophage uptake",
    );
    expect(result.suggestedValidationFocus).toContain(
      "Fluxus ledger and recovery mapping",
    );
    expect(result.suggestedValidationFocus).toContain(
      "Compare against PLGA/liposome/simple BPMO controls",
    );
  });

  it("reset scenario restores defaults", () => {
    const changed: VimanaScenarioInputs = {
      ...getDefaultVimanaScenarioInputs(),
      gateLeakageRisk: "High",
      triggerFidelity: "Weak",
    };

    expect(evaluateVimanaScenario(changed).summary).toBe("High concern");
    expect(resetVimanaScenarioInputs()).toEqual(getDefaultVimanaScenarioInputs());
  });

  it("scenario builder does not overwrite manual gate statuses", () => {
    const harness = getVimanaHarness();
    const manualStatuses = {
      ...getUniformVimanaGateStatuses("Pass", harness.gates),
      "Gate 4: Biological interface and cellular handling": "Warn",
    } satisfies VimanaGateStatusMap;
    const before = evaluateVimanaDecision(manualStatuses, harness.gates);

    evaluateVimanaScenario({
      ...getDefaultVimanaScenarioInputs(),
      gateLeakageRisk: "High",
    });

    expect(manualStatuses["Gate 4: Biological interface and cellular handling"]).toBe(
      "Warn",
    );
    expect(evaluateVimanaDecision(manualStatuses, harness.gates)).toEqual(before);
  });

  it("labels outputs as synthetic planning summaries, not evidence", () => {
    const html = renderToStaticMarkup(<VimanaScenarioBuilderPanel />);

    expect(html).toContain(
      "Scenario outputs are synthetic planning summaries only. They are not experimental evidence.",
    );
    expect(html).toContain("Manual checkpoint-status separation");
  });
});
