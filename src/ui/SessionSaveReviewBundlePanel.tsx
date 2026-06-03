import { useEffect, useState, type CSSProperties } from "react";
import {
  clearPlanningSessionFromStorage,
  exportReviewBundleJson,
  getSessionSummary,
  hasSavedPlanningSession,
  loadPlanningSessionFromStorage,
  restorePlanningSessionFromBundle,
  savePlanningSessionToStorage,
  validateReviewBundleJson,
  type PlanningSessionState,
  type StorageLike,
} from "./sessionBundleModel";
import { REVIEW_BUNDLE_DATA_HANDLING_DISCLAIMER } from "./localDataPrivacyModel";

export function SessionSaveReviewBundlePanel({
  bundleText: controlledBundleText,
  hasSavedSession: controlledHasSavedSession,
  onBundleTextChange,
  onHasSavedSessionChange,
  onRestoreSession,
  session,
}: {
  bundleText?: string;
  hasSavedSession?: boolean;
  onBundleTextChange?: (text: string) => void;
  onHasSavedSessionChange?: (exists: boolean) => void;
  onRestoreSession: (session: PlanningSessionState) => void;
  session: PlanningSessionState;
}) {
  const [internalBundleText, setInternalBundleText] = useState("");
  const [internalHasSavedSession, setInternalHasSavedSession] = useState(false);
  const [message, setMessage] = useState(
    "No session action yet. Saved and imported states remain planning records only.",
  );
  const bundleText = controlledBundleText ?? internalBundleText;
  const hasSavedSession =
    controlledHasSavedSession ?? internalHasSavedSession;
  const summary = getSessionSummary(session, hasSavedSession);

  useEffect(() => {
    updateHasSavedSession(hasSavedPlanningSession(getBrowserStorage()));
  }, []);

  function updateBundleText(nextText: string) {
    if (onBundleTextChange !== undefined) {
      onBundleTextChange(nextText);
      return;
    }

    setInternalBundleText(nextText);
  }

  function updateHasSavedSession(exists: boolean) {
    if (onHasSavedSessionChange !== undefined) {
      onHasSavedSessionChange(exists);
      return;
    }

    setInternalHasSavedSession(exists);
  }

  function saveSessionLocally() {
    const storage = getBrowserStorage();

    if (storage === null) {
      setMessage("Local storage is not available in this browser context.");
      return;
    }

    savePlanningSessionToStorage(storage, session);
    updateHasSavedSession(true);
    setMessage(
      "Session saved locally as user-generated planning state only. It is not evidence or validation.",
    );
  }

  function loadSavedSession() {
    const storage = getBrowserStorage();

    if (storage === null) {
      setMessage("Local storage is not available in this browser context.");
      return;
    }

    const result = loadPlanningSessionFromStorage(storage);

    if (!result.ok) {
      setMessage(result.error);
      return;
    }

    onRestoreSession(restorePlanningSessionFromBundle(result.bundle, session));
    updateHasSavedSession(true);
    setMessage(
      "Loaded user-saved / planning state only. Restored checkpoint statuses are saved choices, not evidence.",
    );
  }

  function clearSavedSession() {
    const storage = getBrowserStorage();

    if (storage === null) {
      setMessage("Local storage is not available in this browser context.");
      return;
    }

    clearPlanningSessionFromStorage(storage);
    updateHasSavedSession(false);
    setMessage("Local saved planning session cleared.");
  }

  function exportReviewBundle() {
    updateBundleText(exportReviewBundleJson(session));
    setMessage(
      "Review bundle JSON exported into the text area as a planning record only.",
    );
  }

  function importReviewBundle() {
    const result = validateReviewBundleJson(bundleText);

    if (!result.ok) {
      setMessage(result.error);
      return;
    }

    onRestoreSession(restorePlanningSessionFromBundle(result.bundle, session));
    setMessage(
      "Imported user-saved / planning state only. Imported evidence remains user-supplied and unverified.",
    );
  }

  return (
    <section aria-labelledby="session-bundle-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="session-bundle-title" style={sectionTitleStyle}>
            Session Save / Review Bundle
          </h2>
          <p style={bodyTextStyle}>
            Save local planning choices or export a review bundle for
            collaborators. Saved sessions are not evidence and do not validate
            BPMO-PEtG-ELH.
          </p>
        </div>
        <span style={statusBadgeStyle}>User-saved / planning state only</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Planning-state warning</h3>
        <p style={bodyTextStyle}>
          Saving a session preserves planning choices only. It does not create
          or verify evidence.
        </p>
        <p style={{ ...bodyTextStyle, marginTop: "8px" }}>
          {REVIEW_BUNDLE_DATA_HANDLING_DISCLAIMER}
        </p>
      </section>

      <section style={summaryStyle}>
        <div>
          <div style={smallLabelStyle}>Selected material</div>
          <p style={bodyTextStyle}>{summary.selectedMaterial}</p>
        </div>
        <div>
          <div style={smallLabelStyle}>Imported evidence entries</div>
          <p style={bodyTextStyle}>{summary.evidenceEntryCount}</p>
        </div>
        <div>
          <div style={smallLabelStyle}>Imported reference entries</div>
          <p style={bodyTextStyle}>{summary.referenceEntryCount}</p>
        </div>
        <div>
          <div style={smallLabelStyle}>Claim ledger entries</div>
          <p style={bodyTextStyle}>{summary.claimEntryCount}</p>
        </div>
        <div>
          <div style={smallLabelStyle}>Compound registry entries</div>
          <p style={bodyTextStyle}>{summary.compoundRegistryEntryCount}</p>
        </div>
        <div>
          <div style={smallLabelStyle}>Evidence quality reviews</div>
          <p style={bodyTextStyle}>{summary.evidenceQualityReviewCount}</p>
        </div>
        <div>
          <div style={smallLabelStyle}>3D model asset registry</div>
          <p style={bodyTextStyle}>
            Assets: {summary.modelAssetEntryCount}; missing license:{" "}
            {summary.modelAssetMissingLicenseCount}
          </p>
        </div>
        <div>
          <div style={smallLabelStyle}>Nanocarrier parameter packs</div>
          <p style={bodyTextStyle}>
            Packs: {summary.nanocarrierParameterPackCount}; readiness:{" "}
            {summary.nanocarrierParameterPackReadinessState}
          </p>
        </div>
        <div>
          <div style={smallLabelStyle}>Release blockers / needs work</div>
          <p style={bodyTextStyle}>
            Blocker: {summary.releaseReadinessBlockerCount}; Needs work:{" "}
            {summary.releaseReadinessNeedsWorkCount}
          </p>
        </div>
        <SummaryCounts
          counts={[
            ["Pass", summary.gateStatusCounts.Pass],
            ["Warn", summary.gateStatusCounts.Warn],
            ["Fail", summary.gateStatusCounts.Fail],
            ["Not evaluated", summary.gateStatusCounts["Not evaluated"]],
          ]}
          label="Validation checkpoint statuses"
        />
        <SummaryCounts
          counts={[
            ["Required", summary.comparatorStatusCounts.Required],
            [
              "Evidence needed",
              summary.comparatorStatusCounts["Evidence needed"],
            ],
            [
              "Boundary concern",
              summary.comparatorStatusCounts["Boundary concern"],
            ],
            [
              "Not evaluated",
              summary.comparatorStatusCounts["Not evaluated"],
            ],
          ]}
          label="Comparator statuses"
        />
        <div>
          <div style={smallLabelStyle}>Local saved session</div>
          <p style={bodyTextStyle}>{hasSavedSession ? "Exists" : "Not found"}</p>
        </div>
      </section>

      <div style={buttonWrapStyle}>
        <button onClick={saveSessionLocally} style={buttonStyle} type="button">
          Save session locally
        </button>
        <button onClick={loadSavedSession} style={buttonStyle} type="button">
          Load saved session
        </button>
        <button onClick={clearSavedSession} style={buttonStyle} type="button">
          Clear saved session
        </button>
        <button onClick={exportReviewBundle} style={buttonStyle} type="button">
          Export review bundle JSON
        </button>
        <button onClick={importReviewBundle} style={buttonStyle} type="button">
          Import review bundle JSON
        </button>
      </div>

      <p aria-live="polite" style={messageStyle}>
        {message}
      </p>

      <section style={{ marginTop: "16px" }}>
        <label htmlFor="review-bundle-json" style={inputLabelStyle}>
          Review bundle JSON
        </label>
        <textarea
          id="review-bundle-json"
          onChange={(event) => updateBundleText(event.target.value)}
          placeholder="Paste or export review bundle JSON here. Imported bundles remain user-saved planning state only."
          style={textAreaStyle}
          value={bundleText}
        />
      </section>
    </section>
  );
}

function SummaryCounts({
  counts,
  label,
}: {
  counts: Array<[string, number]>;
  label: string;
}) {
  return (
    <div>
      <div style={smallLabelStyle}>{label}</div>
      <p style={bodyTextStyle}>
        {counts.map(([status, count]) => `${status}: ${count}`).join("; ")}
      </p>
    </div>
  );
}

function getBrowserStorage(): StorageLike | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage;
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const buttonStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  background: "#ffffff",
  color: "#334155",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 800,
  padding: "8px 10px",
};

const buttonWrapStyle: CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  marginTop: "16px",
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
  marginBottom: "16px",
};

const inputLabelStyle: CSSProperties = {
  display: "block",
  color: "#1f2937",
  fontSize: "14px",
  fontWeight: 850,
  lineHeight: 1.3,
  marginBottom: "6px",
};

const messageStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
  margin: "12px 0 0",
  padding: "10px",
};

const panelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "18px 20px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "18px",
  lineHeight: 1.3,
};

const smallLabelStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "11px",
  fontWeight: 850,
  letterSpacing: "0.03em",
  lineHeight: 1.25,
  marginBottom: "4px",
  textTransform: "uppercase",
};

const statusBadgeStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.2,
  padding: "5px 9px",
};

const subheadingStyle: CSSProperties = {
  margin: "0 0 10px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const summaryStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
  gap: "12px",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  marginTop: "16px",
  padding: "12px",
};

const textAreaStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  color: "#1f2937",
  fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace",
  fontSize: "13px",
  lineHeight: 1.45,
  minHeight: "170px",
  padding: "10px",
  resize: "vertical",
  width: "100%",
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};
