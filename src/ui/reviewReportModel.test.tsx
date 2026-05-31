import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ReviewReportExportPanel } from "./ReviewReportExportPanel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import {
  generateMarkdownReviewReport,
  normalizeReportSession,
  REVIEW_REPORT_DISCLAIMER,
  reviewReportContentChecklist,
} from "./reviewReportModel";
import {
  getDefaultPlanningSessionState,
  type PlanningSessionState,
} from "./sessionBundleModel";
import {
  evaluateVimanaDecision,
  getVimanaHarness,
} from "./vimanaHarnessModel";

const evidenceEntry: ImportedEvidenceEntry = {
  assayReadoutType: "DLS / NTA",
  evidenceId: "report-entry-001",
  evidenceStatus: "moderate",
  evidenceType: "in vitro assay",
  linkedComparatorControl: "BPMO core alone",
  linkedMaterialLedger: "BPMO core / silicon-containing material",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  limitations: "user supplied; not interpreted",
  measuredEndpoint: "not supplied",
  resultValue: "not supplied",
  sourceCitationPlaceholder: "not supplied",
  title: "Report evidence placeholder",
  uncertaintyConfidenceNote: "not supplied",
  units: null,
};

function getReportSession(): PlanningSessionState {
  const session = getDefaultPlanningSessionState("materials-atlas");

  return {
    ...session,
    comparatorStatuses: {
      ...session.comparatorStatuses,
      "free-payload": "Evidence needed",
    },
    gateStatuses: {
      ...session.gateStatuses,
      "Gate 1: Physicochemical assembly identity": "Pass",
      "Gate 2: Gate stability and trigger fidelity": "Warn",
    },
    reviewerNotes: {
      "Gate 1: Physicochemical assembly identity": "trace source before review",
    },
    scenarioInputs: {
      ...session.scenarioInputs,
      gateLeakageRisk: "High",
      triggerFidelity: "Weak",
    },
    selectedMaterial: "bpmo-pmo",
    selectedRuleFilter: "fluxus",
  };
}

describe("human-readable review report export", () => {
  it("generated Markdown includes the required disclaimer", () => {
    const report = generateMarkdownReviewReport(
      getDefaultPlanningSessionState(),
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain(REVIEW_REPORT_DISCLAIMER);
    expect(report).toContain("# Aurora Virtual Human Twin Review Report");
  });

  it("no evidence state says No evidence supplied", () => {
    const report = generateMarkdownReviewReport(
      getDefaultPlanningSessionState(),
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("No evidence supplied.");
  });

  it("imported evidence is labelled user-supplied and unverified", () => {
    const report = generateMarkdownReviewReport(
      {
        ...getDefaultPlanningSessionState(),
        evidenceEntries: [evidenceEntry],
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("Report evidence placeholder");
    expect(report).toContain("User-supplied / unverified.");
  });

  it("report includes all five gate statuses and final decision state", () => {
    const report = generateMarkdownReviewReport(
      getReportSession(),
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("Gate 1: Physicochemical assembly identity: Pass");
    expect(report).toContain("Gate 2: Gate stability and trigger fidelity: Warn");
    expect(report).toContain("Gate 3: Core degradation and product identity: Not evaluated");
    expect(report).toContain("Gate 4: Biological interface and cellular handling: Not evaluated");
    expect(report).toContain("Gate 5: Fluxus mass-balance recovery: Not evaluated");
    expect(report).toContain("Final decision state: Redesign");
  });

  it("report includes scenario inputs and suggested validation focus", () => {
    const report = generateMarkdownReviewReport(
      getReportSession(),
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("Gate leakage risk: High");
    expect(report).toContain("Trigger fidelity: Weak");
    expect(report).toContain("Gate stability / trigger-release assays");
  });

  it("report includes comparator-control and evidence coverage summaries", () => {
    const report = generateMarkdownReviewReport(
      {
        ...getReportSession(),
        evidenceEntries: [evidenceEntry],
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(report).toContain("## Comparator-Control Matrix Summary");
    expect(report).toContain("Free payload: Evidence needed");
    expect(report).toContain("## Evidence Coverage Summary");
    expect(report).toContain("Imported evidence entries: 1");
    expect(report).toContain(
      "Gate 1: Physicochemical assembly identity: Evidence ready for human review",
    );
  });

  it("report generation does not mutate validation gate statuses", () => {
    const harness = getVimanaHarness();
    const session = getReportSession();
    const before = evaluateVimanaDecision(session.gateStatuses, harness.gates);

    generateMarkdownReviewReport(
      {
        ...session,
        evidenceEntries: [evidenceEntry],
      },
      "2026-05-31T00:00:00.000Z",
    );

    expect(evaluateVimanaDecision(session.gateStatuses, harness.gates)).toEqual(
      before,
    );
  });

  it("report generation handles missing optional session fields safely", () => {
    const normalized = normalizeReportSession({ evidenceEntries: [evidenceEntry] });
    const report = generateMarkdownReviewReport(
      { evidenceEntries: [evidenceEntry] },
      "2026-05-31T00:00:00.000Z",
    );

    expect(normalized.selectedMaterial).toBe("classical-sba15-mcm41");
    expect(report).toContain("Selected material family:");
    expect(report).toContain("Report evidence placeholder");
  });

  it("renders the report export panel checklist and warning", () => {
    const html = renderToStaticMarkup(
      <ReviewReportExportPanel session={getDefaultPlanningSessionState()} />,
    );

    expect(html).toContain("Review Report Export");
    expect(html).toContain("Markdown report is not evidence");
    expect(html).toContain("Generate Markdown report");
    for (const item of reviewReportContentChecklist) {
      expect(html).toContain(item);
    }
  });
});
