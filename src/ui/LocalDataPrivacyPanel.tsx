import { useState, type CSSProperties } from "react";
import {
  beforeSharingChecklist,
  getLocalDataInventory,
  LOCAL_DATA_HANDLING_NOTE,
  LOCAL_DATA_NO_PRIVATE_DATA_WARNING,
  LOCAL_DATA_PRIVACY_EXPLANATION,
  localResetActions,
  type LocalDataInventoryInput,
  type LocalResetActionId,
} from "./localDataPrivacyModel";

export function LocalDataPrivacyPanel({
  inventoryInput,
  onClearGeneratedReportsOnly,
  onClearImportedCompoundsOnly,
  onClearImportedEvidenceOnly,
  onClearImportedReferencesOnly,
  onClearParameterPacksOnly = () => undefined,
  onClearReviewerNotesOnly,
  onClearSavedLocalSessionOnly,
  onFullLocalPrototypeReset,
  onResetMaterialsAtlasWorkspace,
}: {
  inventoryInput: LocalDataInventoryInput;
  onClearGeneratedReportsOnly: () => void;
  onClearImportedCompoundsOnly: () => void;
  onClearImportedEvidenceOnly: () => void;
  onClearImportedReferencesOnly: () => void;
  onClearParameterPacksOnly?: () => void;
  onClearReviewerNotesOnly: () => void;
  onClearSavedLocalSessionOnly: () => void;
  onFullLocalPrototypeReset: () => void;
  onResetMaterialsAtlasWorkspace: () => void;
}) {
  const [pendingActionId, setPendingActionId] =
    useState<LocalResetActionId | null>(null);
  const [message, setMessage] = useState(
    "No local data reset action has been applied.",
  );
  const inventory = getLocalDataInventory(inventoryInput);

  function requestOrApplyAction(actionId: LocalResetActionId) {
    const action = localResetActions.find((item) => item.id === actionId);

    if (pendingActionId !== actionId) {
      setPendingActionId(actionId);
      setMessage(
        `Confirm "${action?.label ?? "this reset action"}" to apply it. This cannot be undone in the current browser session.`,
      );
      return;
    }

    applyAction(actionId);
    setPendingActionId(null);
    setMessage(`${action?.label ?? "Reset action"} applied.`);
  }

  function applyAction(actionId: LocalResetActionId) {
    if (actionId === "clear-imported-evidence") {
      onClearImportedEvidenceOnly();
      return;
    }

    if (actionId === "clear-imported-compounds") {
      onClearImportedCompoundsOnly();
      return;
    }

    if (actionId === "clear-imported-references") {
      onClearImportedReferencesOnly();
      return;
    }

    if (actionId === "clear-parameter-packs") {
      onClearParameterPacksOnly();
      return;
    }

    if (actionId === "clear-reviewer-notes") {
      onClearReviewerNotesOnly();
      return;
    }

    if (actionId === "clear-generated-reports") {
      onClearGeneratedReportsOnly();
      return;
    }

    if (actionId === "clear-saved-local-session") {
      onClearSavedLocalSessionOnly();
      return;
    }

    if (actionId === "reset-materials-atlas-workspace") {
      onResetMaterialsAtlasWorkspace();
      return;
    }

    onFullLocalPrototypeReset();
  }

  return (
    <section aria-labelledby="local-data-privacy-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="local-data-privacy-title" style={sectionTitleStyle}>
            Local Data Privacy / Workspace Reset
          </h2>
          <p style={bodyTextStyle}>{LOCAL_DATA_PRIVACY_EXPLANATION}</p>
        </div>
        <span style={statusBadgeStyle}>local browser controls</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>No private data warning</h3>
        <p style={bodyTextStyle}>{LOCAL_DATA_NO_PRIVATE_DATA_WARNING}</p>
      </section>

      <section style={noteStyle}>
        <h3 style={subheadingStyle}>Data handling note</h3>
        <p style={bodyTextStyle}>{LOCAL_DATA_HANDLING_NOTE}</p>
      </section>

      <section aria-label="Local Data Inventory" style={summaryStyle}>
        <InventoryCell
          label="Imported evidence entries"
          value={inventory.importedEvidenceEntries}
        />
        <InventoryCell
          label="Compound registry entries"
          value={inventory.compoundRegistryEntries}
        />
        <InventoryCell
          label="Imported references"
          value={inventory.importedReferences}
        />
        <InventoryCell
          label="Model asset metadata entries"
          value={inventory.modelAssetMetadataEntries}
        />
        <InventoryCell
          label="Nanocarrier parameter packs"
          value={inventory.nanocarrierParameterPacks}
        />
        <InventoryCell
          label="Claim reviewer notes"
          value={inventory.claimReviewerNotes}
        />
        <InventoryCell
          label="Evidence quality reviews"
          value={inventory.evidenceQualityReviews}
        />
        <InventoryCell
          label="Checkpoint reviewer notes"
          value={inventory.gateReviewerNotes}
        />
        <InventoryCell
          label="Traceability notes"
          value={inventory.traceabilityNotes}
        />
        <InventoryCell label="Workplan notes" value={inventory.workplanNotes} />
        <InventoryCell
          label="Collaborator task notes"
          value={inventory.collaboratorTaskNotes}
        />
        <InventoryCell
          label="Generated report"
          value={inventory.generatedReportPresent ? "Present" : "Absent"}
        />
        <InventoryCell
          label="Local saved session"
          value={inventory.localSavedSessionPresent ? "Present" : "Absent"}
        />
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Before sharing</h3>
        <div style={checklistGridStyle}>
          {beforeSharingChecklist.map((item) => (
            <div key={item} style={checklistItemStyle}>
              <span aria-hidden="true" style={checkMarkStyle}>
                check
              </span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Reset controls</h3>
        <p style={bodyTextStyle}>
          Each reset action requires a second confirmation click before it is
          applied.
        </p>
        <div style={buttonWrapStyle}>
          {localResetActions.map((action) => {
            const pending = pendingActionId === action.id;

            return (
              <button
                key={action.id}
                aria-label={`${pending ? "Confirm" : "Request"} ${action.label}`}
                onClick={() => requestOrApplyAction(action.id)}
                style={{
                  ...buttonStyle,
                  background: pending ? "#fff7ed" : "#ffffff",
                  borderColor: pending ? "#fb923c" : "#cbd5e1",
                  color: pending ? "#9a3412" : "#334155",
                }}
                type="button"
              >
                {pending ? `Confirm ${action.label}` : action.label}
              </button>
            );
          })}
        </div>
      </section>

      <p aria-live="polite" style={messageStyle}>
        {message}
      </p>
    </section>
  );
}

function InventoryCell({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) {
  return (
    <div>
      <div style={smallLabelStyle}>{label}</div>
      <p style={summaryValueStyle}>{value}</p>
    </div>
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const buttonStyle: CSSProperties = {
  border: "1px solid",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 850,
  padding: "8px 10px",
};

const buttonWrapStyle: CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  marginTop: "12px",
};

const checkMarkStyle: CSSProperties = {
  color: "#166534",
  fontWeight: 900,
};

const checklistGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "10px",
};

const checklistItemStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  gap: "8px",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
  padding: "10px",
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
  marginBottom: "14px",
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

const noteStyle: CSSProperties = {
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#f8fafc",
  marginTop: "12px",
  padding: "12px",
};

const panelStyle: CSSProperties = {
  display: "grid",
  gap: "14px",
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
  letterSpacing: 0,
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
  gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
  gap: "12px",
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const summaryValueStyle: CSSProperties = {
  margin: 0,
  color: "#1f2937",
  fontSize: "18px",
  fontWeight: 850,
  lineHeight: 1.2,
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};
