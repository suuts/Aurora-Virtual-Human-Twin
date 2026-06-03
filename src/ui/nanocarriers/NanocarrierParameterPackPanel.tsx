import { useState, type CSSProperties } from "react";
import {
  exportNanocarrierParameterPackJson,
  getBlankNanocarrierParameterPackJson,
  getCriticalParameterCategoryResults,
  getParameterPackReadiness,
  getParameterPackSummary,
  NANOCARRIER_PARAMETER_PACK_EXPLANATION,
  PARAMETER_PACK_READINESS_WARNING,
  reviewerDecisionValues,
  validateNanocarrierParameterPackJson,
  type NanocarrierParameterPack,
  type ParameterPackReviewerDecision,
} from "./nanocarrierParameterPackModel";

export function NanocarrierParameterPackPanel({
  entries,
  onEntriesChange,
}: {
  entries: NanocarrierParameterPack[];
  onEntriesChange: (entries: NanocarrierParameterPack[]) => void;
}) {
  const [jsonText, setJsonText] = useState("");
  const [message, setMessage] = useState(
    "No parameter-pack action yet. Imported parameter packs remain user-supplied / unverified unless reviewed.",
  );
  const summary = getParameterPackSummary(entries);

  function validateJson() {
    const result = validateNanocarrierParameterPackJson(jsonText);

    setMessage(
      result.ok
        ? `Parameter-pack JSON validates for ${result.entries.length} pack/pack(s). Missing values remain missing.`
        : result.error,
    );
  }

  function importJson() {
    const result = validateNanocarrierParameterPackJson(jsonText);

    if (!result.ok) {
      setMessage(result.error);
      return;
    }

    onEntriesChange(result.entries);
    setMessage(
      "Imported parameter packs as user-supplied planning inputs only. No values were inferred or estimated.",
    );
  }

  function exportJson() {
    setJsonText(exportNanocarrierParameterPackJson(entries));
    setMessage("Parameter-pack JSON exported as planning data only.");
  }

  function clearPacks() {
    onEntriesChange([]);
    setMessage("Imported nanocarrier parameter packs cleared.");
  }

  function loadBlankExample() {
    setJsonText(getBlankNanocarrierParameterPackJson());
    setMessage(
      "Loaded blank example schema only: placeholder only, not real parameter data, no evidence supplied.",
    );
  }

  function updatePack(nextPack: NanocarrierParameterPack) {
    onEntriesChange(
      entries.map((entry) =>
        entry.packId === nextPack.packId ? nextPack : entry,
      ),
    );
  }

  return (
    <section aria-labelledby="nanocarrier-parameter-pack-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="nanocarrier-parameter-pack-title" style={sectionTitleStyle}>
            Nanocarrier Fate Parameter Pack
          </h2>
          <p style={bodyTextStyle}>{NANOCARRIER_PARAMETER_PACK_EXPLANATION}</p>
        </div>
        <span style={statusBadgeStyle}>mathematical interface only</span>
      </div>

      <section aria-label="Mathematical Readiness Gate" style={readinessStyle}>
        <div style={smallLabelStyle}>Mathematical Readiness Gate</div>
        <p style={readinessValueStyle}>{summary.readinessState}</p>
        <p style={{ ...bodyTextStyle, marginTop: "8px" }}>
          {PARAMETER_PACK_READINESS_WARNING}
        </p>
        <dl style={summaryGridStyle}>
          <SummaryCell label="Imported packs" value={summary.importedPackCount} />
          <SummaryCell label="Rejected / unsuitable" value={summary.rejectedPackCount} />
          <SummaryCell
            label="Missing critical categories"
            value={
              summary.missingCriticalCategories.length === 0
                ? "None"
                : summary.missingCriticalCategories.join("; ")
            }
          />
        </dl>
      </section>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Boundary</h3>
        <p style={bodyTextStyle}>
          This panel does not run a quantitative nanocarrier simulation. Missing
          clearance, biodistribution, degradation, uptake, payload-release, or
          organ-retention values remain missing.
        </p>
      </section>

      <section style={exampleStyle}>
        <h3 style={subheadingStyle}>Blank example schema</h3>
        <p style={bodyTextStyle}>
          placeholder only; not real parameter data; not experimentally
          validated; not suitable for quantitative simulation; no evidence
          supplied.
        </p>
      </section>

      <div style={buttonWrapStyle}>
        <button onClick={validateJson} style={buttonStyle} type="button">
          Validate parameter pack JSON
        </button>
        <button onClick={importJson} style={buttonStyle} type="button">
          Import parameter pack JSON
        </button>
        <button onClick={exportJson} style={buttonStyle} type="button">
          Export parameter pack JSON
        </button>
        <button onClick={clearPacks} style={buttonStyle} type="button">
          Clear imported parameter packs
        </button>
        <button onClick={loadBlankExample} style={buttonStyle} type="button">
          Load blank example schema
        </button>
      </div>

      <p aria-live="polite" style={messageStyle}>
        {message}
      </p>

      <section style={{ marginTop: "14px" }}>
        <label htmlFor="nanocarrier-parameter-pack-json" style={inputLabelStyle}>
          Parameter pack JSON
        </label>
        <textarea
          id="nanocarrier-parameter-pack-json"
          onChange={(event) => setJsonText(event.target.value)}
          placeholder="Paste user-supplied nanocarrier parameter-pack JSON here. Missing values are not estimated."
          style={textAreaStyle}
          value={jsonText}
        />
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Imported parameter packs</h3>
        {entries.length === 0 ? (
          <p style={emptyStateStyle}>
            No usable parameter pack supplied. Mathematical readiness remains
            Not ready.
          </p>
        ) : (
          <div style={cardGridStyle}>
            {entries.map((entry) => (
              <ParameterPackCard
                entry={entry}
                key={entry.packId}
                onEntryChange={updatePack}
              />
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

function ParameterPackCard({
  entry,
  onEntryChange,
}: {
  entry: NanocarrierParameterPack;
  onEntryChange: (entry: NanocarrierParameterPack) => void;
}) {
  const readiness = getParameterPackReadiness(entry);
  const categoryResults = getCriticalParameterCategoryResults(entry);

  function updateReviewerDecision(value: ParameterPackReviewerDecision) {
    onEntryChange({ ...entry, reviewerDecision: value });
  }

  return (
    <article style={cardStyle}>
      <div style={cardHeaderStyle}>
        <div>
          <h4 style={cardTitleStyle}>{entry.candidateName}</h4>
          <p style={smallTextStyle}>{entry.packId}</p>
        </div>
        <span style={statusBadgeStyle}>{readiness.readinessState}</span>
      </div>

      <dl style={metadataGridStyle}>
        <MetadataLine label="Material family" value={formatValue(entry.materialFamily)} />
        <MetadataLine label="Architecture type" value={formatValue(entry.architectureType)} />
        <MetadataLine label="Source status" value={entry.sourceStatus} />
        <MetadataLine label="Linked gate" value={formatValue(entry.linkedGate)} />
        <MetadataLine label="Supplied parameter count" value={String(readiness.suppliedParameterCount)} />
        <MetadataLine label="Missing critical parameter count" value={String(readiness.missingCriticalFieldCount)} />
        <MetadataLine label="Limitations" value={formatValue(entry.limitations)} />
      </dl>

      <section style={missingStyle}>
        <h5 style={minorHeadingStyle}>Missing critical categories</h5>
        <p style={bodyTextStyle}>
          {readiness.missingCriticalCategories.length === 0
            ? "None"
            : readiness.missingCriticalCategories.join("; ")}
        </p>
        <details style={{ marginTop: "8px" }}>
          <summary style={summaryToggleStyle}>Show category checklist</summary>
          <ul style={listStyle}>
            {categoryResults.map((result) => (
              <li key={result.category}>
                <strong>{result.category}:</strong>{" "}
                {result.missing
                  ? result.missingFields.join("; ")
                  : "critical fields supplied"}
              </li>
            ))}
          </ul>
        </details>
      </section>

      <label style={inputLabelStyle}>
        Reviewer decision
        <select
          onChange={(event) =>
            updateReviewerDecision(event.target.value as ParameterPackReviewerDecision)
          }
          style={selectStyle}
          value={entry.reviewerDecision}
        >
          {reviewerDecisionValues.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </label>

      <label style={inputLabelStyle}>
        Reviewer note
        <textarea
          onChange={(event) =>
            onEntryChange({ ...entry, reviewerNote: event.target.value })
          }
          placeholder="Planning note only; not evidence or validation."
          style={noteAreaStyle}
          value={entry.reviewerNote ?? ""}
        />
      </label>
    </article>
  );
}

function SummaryCell({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <dt style={smallLabelStyle}>{label}</dt>
      <dd style={summaryValueStyle}>{value}</dd>
    </div>
  );
}

function MetadataLine({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt style={metadataTermStyle}>{label}</dt>
      <dd style={metadataValueStyle}>{value}</dd>
    </div>
  );
}

function formatValue(value: string | null): string {
  return value === null || value.trim() === "" ? "not supplied" : value;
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
  fontWeight: 850,
  padding: "8px 10px",
};

const buttonWrapStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "8px",
  marginTop: "14px",
};

const cardGridStyle: CSSProperties = {
  display: "grid",
  gap: "12px",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(380px, 100%), 1fr))",
};

const cardHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
  marginBottom: "12px",
};

const cardStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "14px",
};

const cardTitleStyle: CSSProperties = {
  margin: "0 0 4px",
  color: "#1f2937",
  fontSize: "16px",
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

const exampleStyle: CSSProperties = {
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#f8fafc",
  marginTop: "12px",
  padding: "12px",
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
  marginBottom: "14px",
};

const inputLabelStyle: CSSProperties = {
  display: "grid",
  gap: "6px",
  color: "#1f2937",
  fontSize: "13px",
  fontWeight: 850,
  lineHeight: 1.35,
  marginTop: "12px",
};

const listStyle: CSSProperties = {
  margin: "8px 0 0",
  paddingLeft: "18px",
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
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

const metadataGridStyle: CSSProperties = {
  display: "grid",
  gap: "9px",
  margin: 0,
};

const metadataTermStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "12px",
  fontWeight: 800,
  lineHeight: 1.35,
  marginBottom: "2px",
};

const metadataValueStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "13px",
  lineHeight: 1.45,
  margin: 0,
  overflowWrap: "anywhere",
};

const minorHeadingStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "14px",
  lineHeight: 1.3,
};

const missingStyle: CSSProperties = {
  border: "1px solid #bfdbfe",
  borderRadius: "8px",
  background: "#eff6ff",
  marginTop: "12px",
  padding: "12px",
};

const noteAreaStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  color: "#1f2937",
  fontSize: "13px",
  lineHeight: 1.45,
  minHeight: "74px",
  padding: "9px",
  resize: "vertical",
};

const panelStyle: CSSProperties = {
  display: "grid",
  gap: "12px",
};

const readinessStyle: CSSProperties = {
  border: "1px solid #bfdbfe",
  borderRadius: "8px",
  background: "#eff6ff",
  padding: "12px",
};

const readinessValueStyle: CSSProperties = {
  margin: 0,
  color: "#1d4ed8",
  fontSize: "18px",
  fontWeight: 850,
  lineHeight: 1.25,
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "18px",
  lineHeight: 1.3,
};

const selectStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  color: "#1f2937",
  fontSize: "13px",
  padding: "8px",
};

const smallLabelStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "11px",
  fontWeight: 850,
  lineHeight: 1.25,
  marginBottom: "4px",
  textTransform: "uppercase",
};

const smallTextStyle: CSSProperties = {
  margin: 0,
  color: "#64748b",
  fontSize: "13px",
  lineHeight: 1.45,
};

const statusBadgeStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #bfdbfe",
  borderRadius: "999px",
  background: "#eff6ff",
  color: "#1d4ed8",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.2,
  padding: "7px 10px",
};

const subheadingStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "14px",
  lineHeight: 1.3,
};

const summaryGridStyle: CSSProperties = {
  display: "grid",
  gap: "10px",
  gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
  margin: "12px 0 0",
};

const summaryToggleStyle: CSSProperties = {
  color: "#1d4ed8",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 800,
};

const summaryValueStyle: CSSProperties = {
  margin: 0,
  color: "#1f2937",
  fontSize: "14px",
  fontWeight: 850,
  lineHeight: 1.35,
};

const textAreaStyle: CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  boxSizing: "border-box",
  color: "#1f2937",
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  fontSize: "12px",
  lineHeight: 1.45,
  minHeight: "220px",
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
