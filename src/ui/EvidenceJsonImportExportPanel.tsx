import { useState, type CSSProperties } from "react";
import {
  clearImportedEvidence,
  exportEvidenceJson,
  formatEvidenceStatus,
  formatEvidenceValue,
  getEvidenceCoverageSummary,
  getExampleEvidenceSchemaJson,
  validateEvidenceJson,
  type ImportedEvidenceEntry,
} from "./evidenceJsonModel";

export function EvidenceJsonImportExportPanel({
  importedEntries,
  initialImportedEntries = [],
  onImportedEntriesChange,
}: {
  importedEntries?: ImportedEvidenceEntry[];
  initialImportedEntries?: ImportedEvidenceEntry[];
  onImportedEntriesChange?: (entries: ImportedEvidenceEntry[]) => void;
}) {
  const [jsonText, setJsonText] = useState("");
  const [internalImportedEntries, setInternalImportedEntries] = useState<
    ImportedEvidenceEntry[]
  >(
    initialImportedEntries,
  );
  const activeImportedEntries = importedEntries ?? internalImportedEntries;
  const [message, setMessage] = useState(
    "No evidence supplied. Imported evidence will remain user-supplied and unverified.",
  );
  const coverage = getEvidenceCoverageSummary(activeImportedEntries);

  function updateImportedEntries(entries: ImportedEvidenceEntry[]) {
    setInternalImportedEntries(entries);
    onImportedEntriesChange?.(entries);
  }

  function validateJson() {
    const result = validateEvidenceJson(jsonText);

    setMessage(
      result.ok
        ? `JSON is structurally valid for ${result.entries.length} evidence entr${result.entries.length === 1 ? "y" : "ies"}.`
        : result.error,
    );
  }

  function importEvidence() {
    const result = validateEvidenceJson(jsonText);

    if (!result.ok) {
      setMessage(result.error);
      return;
    }

    updateImportedEntries(result.entries);
    setMessage(
      `Imported ${result.entries.length} user-supplied, unverified evidence entr${result.entries.length === 1 ? "y" : "ies"}.`,
    );
  }

  function clearEvidence() {
    updateImportedEntries(clearImportedEvidence());
    setMessage("Imported evidence cleared. No evidence supplied.");
  }

  function exportCurrentEvidence() {
    setJsonText(exportEvidenceJson(activeImportedEntries));
    setMessage("Current imported evidence JSON copied into the text area.");
  }

  function loadExampleSchema() {
    setJsonText(getExampleEvidenceSchemaJson());
    setMessage(
      "Example schema loaded only. Placeholder only; no experimental data supplied; not evidence.",
    );
  }

  return (
    <section aria-labelledby="evidence-json-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="evidence-json-title" style={sectionTitleStyle}>
            Evidence JSON Import / Export
          </h2>
          <p style={bodyTextStyle}>
            Collaborators can paste structured evidence JSON here for planning
            review. Imported entries remain separate from validation checkpoint
            statuses.
          </p>
        </div>
        <span style={statusBadgeStyle}>User-supplied / unverified</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Imported evidence warning</h3>
        <p style={bodyTextStyle}>
          Imported evidence is user-supplied and unverified. It does not
          automatically validate a material, checkpoint, comparator, or Vimana
          candidate.
        </p>
      </section>

      <section style={{ marginTop: "16px" }}>
        <label style={inputLabelStyle} htmlFor="evidence-json-textarea">
          Evidence JSON
        </label>
        <textarea
          id="evidence-json-textarea"
          onChange={(event) => setJsonText(event.target.value)}
          placeholder="Paste evidence JSON here. Fields may use null or not supplied."
          style={textAreaStyle}
          value={jsonText}
        />
        <div style={buttonWrapStyle}>
          <button onClick={validateJson} style={buttonStyle} type="button">
            Validate JSON
          </button>
          <button onClick={importEvidence} style={buttonStyle} type="button">
            Import evidence
          </button>
          <button onClick={clearEvidence} style={buttonStyle} type="button">
            Clear imported evidence
          </button>
          <button onClick={exportCurrentEvidence} style={buttonStyle} type="button">
            Export current evidence JSON
          </button>
          <button onClick={loadExampleSchema} style={buttonStyle} type="button">
            Load example schema only
          </button>
        </div>
        <p aria-live="polite" style={messageStyle}>
          {message}
        </p>
      </section>

      <section style={summaryStyle}>
        <div>
          <h3 style={subheadingStyle}>Evidence coverage summary</h3>
          <p style={bodyTextStyle}>
            Imported entries: {coverage.importedEntryCount}
          </p>
        </div>
        <SummaryList
          label="Gates with at least one imported entry"
          values={coverage.gatesWithImportedEvidence}
        />
        <SummaryList
          label="Gates with no imported entries"
          values={coverage.gatesWithoutImportedEvidence}
        />
        <SummaryList
          label="Evidence statuses represented"
          values={coverage.evidenceStatusesRepresented}
        />
      </section>

      <section style={{ marginTop: "16px" }}>
        <div style={sectionHeaderStyle}>
          <h3 style={subheadingStyle}>Imported Evidence Entries</h3>
          <span style={statusBadgeStyle}>
            {activeImportedEntries.length === 0
              ? "No evidence supplied"
              : "User-supplied / unverified"}
          </span>
        </div>
        {activeImportedEntries.length === 0 ? (
          <p style={emptyStateStyle}>
            No imported evidence is currently supplied. Nothing here should be
            treated as validation evidence.
          </p>
        ) : (
          <div style={cardGridStyle}>
            {activeImportedEntries.map((entry, index) => (
              <article
                key={`${formatEvidenceValue(entry.evidenceId)}-${index}`}
                style={evidenceCardStyle}
              >
                <div style={evidenceCardHeaderStyle}>
                  <h4 style={cardTitleStyle}>{formatEvidenceValue(entry.title)}</h4>
                  <span style={statusBadgeStyle}>
                    {formatEvidenceStatus(entry.evidenceStatus)}
                  </span>
                </div>
                <DetailLine
                  label="Evidence type"
                  value={formatEvidenceValue(entry.evidenceType)}
                />
                <DetailLine
                  label="Linked gate"
                  value={formatEvidenceValue(entry.linkedValidationGate)}
                />
                <DetailLine
                  label="Linked material class / ledger"
                  value={formatEvidenceValue(entry.linkedMaterialLedger)}
                />
                <DetailLine
                  label="Source / citation placeholder"
                  value={formatEvidenceValue(entry.sourceCitationPlaceholder)}
                />
                <DetailLine
                  label="Limitations"
                  value={formatEvidenceValue(entry.limitations)}
                />
                <p style={provenanceStyle}>User-supplied / unverified</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: "9px" }}>
      <div style={smallLabelStyle}>{label}</div>
      <p style={cardTextStyle}>{value}</p>
    </div>
  );
}

function SummaryList({ label, values }: { label: string; values: string[] }) {
  return (
    <div>
      <div style={smallLabelStyle}>{label}</div>
      <p style={bodyTextStyle}>{values.length > 0 ? values.join("; ") : "None"}</p>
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
  marginTop: "10px",
};

const cardGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
  gap: "12px",
};

const cardTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
};

const cardTitleStyle: CSSProperties = {
  margin: 0,
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const emptyStateStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
  margin: 0,
  padding: "12px",
};

const evidenceCardHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
  marginBottom: "9px",
};

const evidenceCardStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "12px",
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
  margin: "10px 0 0",
  padding: "10px",
};

const panelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "18px 20px",
};

const provenanceStyle: CSSProperties = {
  borderTop: "1px solid #e5eaf0",
  color: "#475569",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.3,
  margin: "10px 0 0",
  paddingTop: "9px",
  textTransform: "uppercase",
};

const sectionHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "10px",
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
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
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
  minHeight: "180px",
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
