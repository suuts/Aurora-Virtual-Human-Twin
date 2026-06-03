import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ComparatorStatusMap } from "./comparatorControlMatrixModel";
import { getDefaultComparatorStatusMap } from "./comparatorControlMatrixModel";
import { ValidationWorkplanPanel } from "./ValidationWorkplanPanel";
import {
  exportWorkplanMarkdown,
  generateValidationWorkplan,
  getValidationWorkplanSearchText,
  getWorkplanSummary,
  VALIDATION_WORKPLAN_DISCLAIMER,
} from "./validationWorkplanModel";
import {
  getDefaultVimanaGateStatuses,
  type VimanaGateStatusMap,
} from "./vimanaHarnessModel";
import { getDefaultVimanaScenarioInputs } from "./vimanaScenarioModel";
import { getDefaultReleaseReadinessStatuses } from "./releaseReadinessModel";
import {
  exportReviewBundleJson,
  getDefaultPlanningSessionState,
  restorePlanningSessionFromBundle,
  validateReviewBundleJson,
} from "./sessionBundleModel";
import { blankNanocarrierParameterPack } from "./nanocarriers/nanocarrierParameterPackModel";

function getPanelHtml(): string {
  return renderToStaticMarkup(
    <ValidationWorkplanPanel
      claimEntries={[]}
      comparatorStatuses={getDefaultComparatorStatusMap()}
      evidenceEntries={[]}
      evidenceQualityReviews={[]}
      gateStatuses={getDefaultVimanaGateStatuses()}
      onReviewerNotesChange={() => undefined}
      onStatusesChange={() => undefined}
      referenceEntries={[]}
      releaseReadinessStatuses={getDefaultReleaseReadinessStatuses()}
      reviewerNotes={{}}
      scenarioInputs={getDefaultVimanaScenarioInputs()}
      traceabilityReviewerNotes={{}}
      workplanStatuses={{}}
    />,
  );
}

describe("validation workplan generator", () => {
  it("renders grouped workplan items", () => {
    const html = getPanelHtml();

    expect(html).toContain("Vimana Validation Workplan");
    expect(html).toContain("Checkpoint 1: Assembly identity");
    expect(html).toContain("Checkpoint 5: Material-fate / mass-balance recovery");
    expect(html).toContain("Comparator controls");
    expect(html).toContain("Claims audit");
  });

  it("Fail checkpoint creates a Critical workplan item", () => {
    const gateStatuses: VimanaGateStatusMap = {
      ...getDefaultVimanaGateStatuses(),
      "Gate 1: Physicochemical assembly identity": "Fail",
    };
    const items = generateValidationWorkplan({ gateStatuses });
    const failedGateItem = items.find((item) =>
      item.itemTitle.includes("Resolve failed validation checkpoint"),
    );

    expect(failedGateItem?.priority).toBe("Critical");
  });

  it("Not evaluated checkpoint creates a High workplan item", () => {
    const items = generateValidationWorkplan();
    const gateItem = items.find((item) =>
      item.itemTitle.includes(
        "Define evidence needed for Checkpoint 1 - Assembly identity",
      ),
    );

    expect(gateItem?.priority).toBe("High");
  });

  it("missing Fluxus evidence creates a Critical workplan item", () => {
    const items = generateValidationWorkplan();
    const fluxusItem = items.find((item) =>
      item.itemTitle.includes("Resolve Fluxus mass-balance gaps"),
    );

    expect(fluxusItem?.priority).toBe("Critical");
    expect(fluxusItem?.suggestedEvidenceType).toContain("blood / urine / feces");
  });

  it("missing parameter-pack Fluxus category creates a Critical workplan item", () => {
    const items = generateValidationWorkplan({
      parameterPackEntries: [
        {
          ...blankNanocarrierParameterPack,
          candidateName: "Partial Fluxus pack fixture",
          linkedGate: "Gate 5: Fluxus mass-balance recovery",
          linkedVimanaLayer: "clearance-retention-ledger",
          packId: "partial-fluxus-pack",
          sourceStatus: "user-supplied / unverified",
        },
      ],
    });
    const fluxusParameterItem = items.find((item) =>
      item.itemTitle.includes(
        "Supply reviewed parameter-pack inputs for Fluxus mass-balance recovery",
      ),
    );

    expect(fluxusParameterItem?.priority).toBe("Critical");
    expect(fluxusParameterItem?.linkedGateOrSection).toBe(
      "Checkpoint 5: Material-fate / mass-balance recovery",
    );
    expect(fluxusParameterItem?.reasonNeeded).toContain(
      "critical accounting gap",
    );
  });

  it("no parameter pack creates a planning workplan item without estimating values", () => {
    const items = generateValidationWorkplan({ parameterPackEntries: [] });
    const packItem = items.find((item) => item.id === "parameter-pack-not-supplied");

    expect(packItem?.priority).toBe("High");
    expect(packItem?.reasonNeeded).toContain("Missing values are not estimated");
  });

  it("unsupported clearance or degradation claim creates a High workplan item", () => {
    const items = generateValidationWorkplan();
    const claimItem = items.find((item) =>
      item.itemTitle.includes("clearance versus redistribution"),
    );

    expect(claimItem?.priority).toBe("High");
  });

  it("missing comparator evidence creates a High workplan item", () => {
    const comparatorStatuses: ComparatorStatusMap = {
      ...getDefaultComparatorStatusMap(),
      "free-payload": "Evidence needed",
    };
    const items = generateValidationWorkplan({ comparatorStatuses });
    const comparatorItem = items.find((item) =>
      item.itemTitle.includes("Free payload"),
    );

    expect(comparatorItem?.priority).toBe("High");
  });

  it("workplan summary counts priorities and statuses correctly", () => {
    const baseline = generateValidationWorkplan();
    const items = generateValidationWorkplan({
      workplanStatuses: {
        [baseline[0].id]: "Done",
        [baseline[1].id]: "Blocked",
      },
    });
    const summary = getWorkplanSummary(items);

    expect(summary.totalWorkplanItems).toBe(items.length);
    expect(summary.criticalItems).toBeGreaterThan(0);
    expect(summary.highPriorityItems).toBeGreaterThan(0);
    expect(summary.blockedItems).toBe(1);
    expect(summary.doneItems).toBe(1);
  });

  it("reviewer notes persist in session and review bundle", () => {
    const session = {
      ...getDefaultPlanningSessionState(),
      workplanReviewerNotes: {
        "gate-not-evaluated-gate-1-physicochemical-assembly-identity":
          "assign evidence owner before review",
      },
      workplanStatuses: {
        "gate-not-evaluated-gate-1-physicochemical-assembly-identity":
          "Needs review" as const,
      },
    };
    const result = validateReviewBundleJson(exportReviewBundleJson(session));

    expect(result.ok).toBe(true);
    if (result.ok) {
      const restored = restorePlanningSessionFromBundle(result.bundle);

      expect(
        restored.workplanReviewerNotes[
          "gate-not-evaluated-gate-1-physicochemical-assembly-identity"
        ],
      ).toBe("assign evidence owner before review");
      expect(
        restored.workplanStatuses[
          "gate-not-evaluated-gate-1-physicochemical-assembly-identity"
        ],
      ).toBe("Needs review");
    }
  });

  it("Markdown workplan export includes required disclaimer and not-evidence/protocol statement", () => {
    const markdown = exportWorkplanMarkdown(generateValidationWorkplan());

    expect(markdown).toContain(VALIDATION_WORKPLAN_DISCLAIMER);
    expect(markdown).toContain("This workplan is not evidence or protocol");
    expect(markdown).toContain("## Workplan Summary");
  });

  it("does not introduce affirmative clinical validation language", () => {
    const searchText = getValidationWorkplanSearchText().toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("proves clinical validation");
    expect(searchText).not.toContain("provides dosing guidance");
  });
});
