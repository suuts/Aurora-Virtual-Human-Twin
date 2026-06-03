import { useState, type CSSProperties } from "react";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import {
  clearImportedReferences,
  exportReferencesJson,
  filterReferenceEntries,
  formatReferenceValue,
  formatReferenceVerificationStatus,
  getBlankReferenceExampleJson,
  getEvidenceReferenceLinks,
  getLinkedReferenceLabel,
  getProvenanceSummary,
  referenceFilterOptions,
  validateReferenceJson,
  type ReferenceEntry,
  type ReferenceFilter,
} from "./referenceRegistryModel";

export function ReferenceRegistryPanel({
  evidenceEntries = [],
  onReferenceEntriesChange,
  referenceEntries,
}: {
  evidenceEntries?: ImportedEvidenceEntry[];
  onReferenceEntriesChange?: (entries: ReferenceEntry[]) => void;
  referenceEntries?: ReferenceEntry[];
}) {
  const [internalReferenceEntries, setInternalReferenceEntries] = useState<
    ReferenceEntry[]
  >([]);
  const [jsonText, setJsonText] = useState("");
  const [selectedFilter, setSelectedFilter] = useState<ReferenceFilter>("All");
  const [message, setMessage] = useState(
    "No references supplied. Imported references remain user-supplied and unverified.",
  );
  const activeReferenceEntries = referenceEntries ?? internalReferenceEntries;
  const filteredReferences = filterReferenceEntries(
    activeReferenceEntries,
    selectedFilter,
  );
  const summary = getProvenanceSummary(activeReferenceEntries, evidenceEntries);
  const evidenceReferenceLinks = getEvidenceReferenceLinks(
    evidenceEntries,
    activeReferenceEntries,
  );

  function updateReferences(entries: ReferenceEntry[]) {
    setInternalReferenceEntries(entries);
    onReferenceEntriesChange?.(entries);
  }

  function validateJson() {
    const result = validateReferenceJson(jsonText);

    setMessage(
      result.ok
        ? `Reference JSON is structurally valid for ${result.entries.length} entr${result.entries.length === 1 ? "y" : "ies"}.`
        : result.error,
    );
  }

  function importReferences() {
    const result = validateReferenceJson(jsonText);

    if (!result.ok) {
      setMessage(result.error);
      return;
    }

    updateReferences(result.entries);
    setMessage(
      `Imported ${result.entries.length} user-supplied, unverified reference entr${result.entries.length === 1 ? "y" : "ies"}.`,
    );
  }

  function clearReferences() {
    updateReferences(clearImportedReferences());
    setMessage("Imported references cleared. No references supplied.");
  }

  function exportReferences() {
    setJsonText(exportReferencesJson(activeReferenceEntries));
    setMessage("Current reference JSON copied into the text area.");
  }

  function loadBlankExample() {
    setJsonText(getBlankReferenceExampleJson());
    setMessage(
      "Blank example schema loaded only. Placeholder only; not a real reference; no evidence supplied; not validation.",
    );
  }

  return (
    <section aria-labelledby="reference-registry-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="reference-registry-title" style={sectionTitleStyle}>
            Reference Registry / Provenance
          </h2>
          <p style={bodyTextStyle}>
            The reference registry stores source metadata for future evidence
            review. References are not evidence by themselves and do not
            validate any material, gate, or candidate.
          </p>
        </div>
        <span style={statusBadgeStyle}>User-supplied / unverified</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>References require review</h3>
        <p style={bodyTextStyle}>
          References and citations require human review. Do not treat a source
          link, DOI, or uploaded note as validated evidence without checking
          methodology, relevance, and controls.
        </p>
      </section>

      <section style={{ marginTop: "16px" }}>
        <label htmlFor="reference-json-textarea" style={inputLabelStyle}>
          Reference JSON
        </label>
        <textarea
          id="reference-json-textarea"
          onChange={(event) => setJsonText(event.target.value)}
          placeholder="Paste reference registry JSON here. Empty and not supplied values are allowed."
          style={textAreaStyle}
          value={jsonText}
        />
        <div style={buttonWrapStyle}>
          <button onClick={validateJson} style={buttonStyle} type="button">
            Validate reference JSON
          </button>
          <button onClick={importReferences} style={buttonStyle} type="button">
            Import references
          </button>
          <button onClick={clearReferences} style={buttonStyle} type="button">
            Clear imported references
          </button>
          <button onClick={exportReferences} style={buttonStyle} type="button">
            Export references JSON
          </button>
          <button onClick={loadBlankExample} style={buttonStyle} type="button">
            Load blank example schema only
          </button>
        </div>
        <p aria-live="polite" style={messageStyle}>
          {message}
        </p>
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Provenance Dashboard</h3>
        <div style={summaryStyle}>
          <SummaryLine
            label="Imported references"
            value={String(summary.importedReferenceCount)}
          />
          <SummaryLine
            label="Linked to evidence entries"
            value={String(summary.referenceCountLinkedToEvidenceEntries)}
          />
          <SummaryLine
            label="Gates with linked references"
            value={formatList(summary.gatesWithLinkedReferences)}
          />
          <SummaryLine
            label="Gates with no linked references"
            value={formatList(summary.gatesWithoutLinkedReferences)}
          />
          <SummaryLine
            label="Materials with linked references"
            value={formatList(summary.materialsWithLinkedReferences)}
          />
          <SummaryLine
            label="References needing review"
            value={formatList(summary.referencesNeedingReview)}
          />
          <SummaryLine
            label="Conflicting or rejected references"
            value={formatList(summary.conflictingOrRejectedReferences)}
          />
        </div>
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Reference Filters</h3>
        <div role="group" aria-label="Reference filters" style={filterWrapStyle}>
          {referenceFilterOptions.map((filter) => {
            const selected = filter === selectedFilter;

            return (
              <button
                key={filter}
                aria-pressed={selected}
                onClick={() => setSelectedFilter(filter)}
                style={{
                  ...filterButtonStyle,
                  background: selected ? "#eff6ff" : "#ffffff",
                  borderColor: selected ? "#2563eb" : "#cbd5e1",
                  color: selected ? "#1d4ed8" : "#334155",
                }}
                type="button"
              >
                {filter}
              </button>
            );
          })}
        </div>
      </section>

      <section style={{ marginTop: "16px" }}>
        <div style={sectionHeaderStyle}>
          <h3 style={subheadingStyle}>Reference Registry</h3>
          <span style={statusBadgeStyle}>
            {activeReferenceEntries.length === 0
              ? "No references supplied"
              : "User-supplied / unverified"}
          </span>
        </div>
        {filteredReferences.length === 0 ? (
          <p style={emptyStateStyle}>
            No references supplied for the current filter.
          </p>
        ) : (
          <div style={cardGridStyle}>
            {filteredReferences.map((entry, index) => (
              <article
                key={`${formatReferenceValue(entry.referenceId)}-${index}`}
                style={cardStyle}
              >
                <div style={cardHeaderStyle}>
                  <h4 style={cardTitleStyle}>
                    {formatReferenceValue(entry.title)}
                  </h4>
                  <span style={statusBadgeStyle}>
                    {formatReferenceVerificationStatus(entry.verificationStatus)}
                  </span>
                </div>
                <DetailLine
                  label="Source type"
                  value={formatReferenceValue(entry.sourceType)}
                />
                <DetailLine label="Year" value={formatReferenceValue(entry.year)} />
                <DetailLine
                  label="Linked gate"
                  value={formatReferenceValue(entry.linkedValidationGate)}
                />
                <DetailLine
                  label="Linked material"
                  value={formatReferenceValue(entry.linkedMaterialFamily)}
                />
                <DetailLine
                  label="Linked comparator"
                  value={formatReferenceValue(entry.linkedComparatorControl)}
                />
                <DetailLine
                  label="Limitations"
                  value={formatReferenceValue(entry.limitationsNotes)}
                />
                <p style={provenanceStyle}>User-supplied / unverified</p>
              </article>
            ))}
          </div>
        )}
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Evidence Reference Links</h3>
        {evidenceEntries.length === 0 ? (
          <p style={emptyStateStyle}>No imported evidence entries to link.</p>
        ) : (
          <div style={cardGridStyle}>
            {evidenceEntries.map((entry, index) => (
              <article
                key={`${formatReferenceValue(entry.evidenceId)}-${index}`}
                style={linkCardStyle}
              >
                <DetailLine
                  label="Evidence"
                  value={formatReferenceValue(entry.title)}
                />
                <DetailLine
                  label="Linked reference"
                  value={getLinkedReferenceLabel(entry, activeReferenceEntries)}
                />
              </article>
            ))}
          </div>
        )}
        {evidenceReferenceLinks.length > 0 ? (
          <p style={{ ...bodyTextStyle, marginTop: "10px" }}>
            Linked reference IDs:{" "}
            {evidenceReferenceLinks
              .map((link) => `${link.evidenceId} -> ${link.referenceId}`)
              .join("; ")}
          </p>
        ) : null}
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

function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={smallLabelStyle}>{label}</div>
      <p style={bodyTextStyle}>{value}</p>
    </div>
  );
}

function formatList(values: string[]): string {
  return values.length > 0 ? values.join("; ") : "None";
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

const cardHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
  marginBottom: "9px",
};

const cardStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "12px",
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

const filterButtonStyle: CSSProperties = {
  border: "1px solid",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 800,
  padding: "8px 10px",
};

const filterWrapStyle: CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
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

const linkCardStyle: CSSProperties = {
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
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
