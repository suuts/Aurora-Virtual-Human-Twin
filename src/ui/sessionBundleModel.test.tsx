import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SessionSaveReviewBundlePanel } from "./SessionSaveReviewBundlePanel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import {
  createReviewBundle,
  exportReviewBundleJson,
  getDefaultPlanningSessionState,
  getSessionBundleSearchText,
  getSessionSummary,
  loadPlanningSessionFromStorage,
  restorePlanningSessionFromBundle,
  REVIEW_BUNDLE_DISCLAIMER,
  savePlanningSessionToStorage,
  validateReviewBundleJson,
  type PlanningSessionState,
  type StorageLike,
} from "./sessionBundleModel";

const evidenceEntry: ImportedEvidenceEntry = {
  assayReadoutType: "DLS / NTA",
  evidenceId: "saved-entry-001",
  evidenceStatus: "strong",
  evidenceType: "in vitro assay",
  linkedComparatorControl: "BPMO core alone",
  linkedMaterialLedger: "BPMO core / silicon-containing material",
  linkedValidationGate: "Gate 1: Physicochemical assembly identity",
  limitations: "user-supplied placeholder; not interpreted",
  measuredEndpoint: "not supplied",
  resultValue: "not supplied",
  sourceCitationPlaceholder: "not supplied",
  title: "Saved evidence placeholder",
  uncertaintyConfidenceNote: "not supplied",
  units: null,
};

class MemoryStorage implements StorageLike {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  removeItem(key: string): void {
    this.values.delete(key);
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

describe("session save and review bundle model", () => {
  it("validates complete review bundles", () => {
    const session: PlanningSessionState = {
      ...getDefaultPlanningSessionState("materials-atlas"),
      evidenceEntries: [evidenceEntry],
      reviewerNotes: {
        "Gate 1: Physicochemical assembly identity": "human review pending",
      },
      selectedMaterial: "bpmo-pmo" as const,
    };
    const bundle = createReviewBundle(session, "2026-05-31T00:00:00.000Z");
    const result = validateReviewBundleJson(JSON.stringify(bundle));

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.bundle.schemaVersion).toBe("aurora-vimana-review-bundle-v1");
      expect(result.bundle.selectedMaterial).toBe("bpmo-pmo");
      expect(result.bundle.evidenceEntries).toHaveLength(1);
    }
  });

  it("invalid review bundle JSON returns an error and does not crash", () => {
    const result = validateReviewBundleJson("{ nope");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain("Invalid review bundle JSON");
    }
  });

  it("exports the required disclaimer", () => {
    const exported = exportReviewBundleJson(getDefaultPlanningSessionState());

    expect(exported).toContain(REVIEW_BUNDLE_DISCLAIMER);
  });

  it("counts local session summary gate statuses correctly", () => {
    const session = getDefaultPlanningSessionState();
    const gateStatuses = {
      ...session.gateStatuses,
      "Gate 1: Physicochemical assembly identity": "Pass",
      "Gate 2: Gate stability and trigger fidelity": "Warn",
      "Gate 3: Core degradation and product identity": "Fail",
    } as const;
    const summary = getSessionSummary({ ...session, gateStatuses }, true);

    expect(summary.gateStatusCounts.Pass).toBe(1);
    expect(summary.gateStatusCounts.Warn).toBe(1);
    expect(summary.gateStatusCounts.Fail).toBe(1);
    expect(summary.gateStatusCounts["Not evaluated"]).toBe(2);
    expect(summary.hasLocalSavedSession).toBe(true);
  });

  it("save and load helpers preserve planning states", () => {
    const storage = new MemoryStorage();
    const session: PlanningSessionState = {
      ...getDefaultPlanningSessionState("materials-atlas"),
      comparatorStatuses: {
        ...getDefaultPlanningSessionState().comparatorStatuses,
        "free-payload": "Evidence needed",
      },
      evidenceEntries: [evidenceEntry],
      gateStatuses: {
        ...getDefaultPlanningSessionState().gateStatuses,
        "Gate 1: Physicochemical assembly identity": "Warn",
      },
      reviewerNotes: {
        "Gate 1: Physicochemical assembly identity": "needs source trace",
      },
      scenarioInputs: {
        ...getDefaultPlanningSessionState().scenarioInputs,
        gateLeakageRisk: "High",
      },
    };

    savePlanningSessionToStorage(storage, session);
    const loaded = loadPlanningSessionFromStorage(storage);

    expect(loaded.ok).toBe(true);
    if (loaded.ok) {
      const restored = restorePlanningSessionFromBundle(loaded.bundle);

      expect(restored.gateStatuses["Gate 1: Physicochemical assembly identity"]).toBe(
        "Warn",
      );
      expect(restored.scenarioInputs.gateLeakageRisk).toBe("High");
      expect(restored.comparatorStatuses["free-payload"]).toBe("Evidence needed");
      expect(restored.evidenceEntries).toHaveLength(1);
      expect(
        restored.reviewerNotes["Gate 1: Physicochemical assembly identity"],
      ).toBe("needs source trace");
    }
  });

  it("renders imported bundles as user-saved planning state only", () => {
    const html = renderToStaticMarkup(
      <SessionSaveReviewBundlePanel
        onRestoreSession={() => undefined}
        session={getDefaultPlanningSessionState()}
      />,
    );

    expect(html).toContain("Session Save / Review Bundle");
    expect(html).toContain("User-saved / planning state only");
    expect(html).toContain(
      "Saving a session preserves planning choices only. It does not create or verify evidence.",
    );
  });

  it("does not convert evidence into validation without saved gate statuses", () => {
    const fallback = getDefaultPlanningSessionState();
    const result = validateReviewBundleJson(
      JSON.stringify({
        schemaVersion: "aurora-vimana-review-bundle-v1",
        evidenceEntries: [evidenceEntry],
      }),
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      const restored = restorePlanningSessionFromBundle(result.bundle, fallback);

      expect(
        Object.values(restored.gateStatuses).every(
          (status) => status === "Not evaluated",
        ),
      ).toBe(true);
    }
  });

  it("restores explicit saved gate statuses as planning choices only", () => {
    const fallback = getDefaultPlanningSessionState();
    const result = validateReviewBundleJson(
      JSON.stringify({
        schemaVersion: "aurora-vimana-review-bundle-v1",
        gateStatuses: {
          "Gate 1: Physicochemical assembly identity": "Pass",
        },
      }),
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      const restored = restorePlanningSessionFromBundle(result.bundle, fallback);

      expect(restored.gateStatuses["Gate 1: Physicochemical assembly identity"]).toBe(
        "Pass",
      );
    }
  });

  it("does not include product or clinical validation claims", () => {
    const searchText = getSessionBundleSearchText().toLowerCase();

    expect(searchText).not.toContain("clinically validated");
    expect(searchText).not.toContain("validated for clinical");
    expect(searchText).not.toContain("product claim");
    expect(searchText).not.toContain("proof of therapy");
  });
});
