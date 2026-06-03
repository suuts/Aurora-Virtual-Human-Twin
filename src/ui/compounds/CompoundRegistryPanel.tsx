import { useState, type CSSProperties } from "react";
import {
  COMPOUND_METADATA_NOT_VALIDATION_MESSAGE,
  COMPOUND_REGISTRY_EXPLANATION,
  DRUGBANK_COMPOUND_CAUTION,
  EXTERNAL_IDS_ONLY_MESSAGE,
  FUTURE_COMPOUND_ADAPTER_NOTE,
  INSUFFICIENT_COMPOUND_PARAMETERS_MESSAGE,
  exportCompoundRegistryJson,
  getBlankCompoundRegistryExampleJson,
  getCompoundReadiness,
  getCompoundRegistrySummary,
  validateCompoundRegistryJson,
  type CompoundRegistryEntry,
  type CompoundRegistryReadiness,
  type CompoundRegistrySummary,
} from "./compoundRegistryModel";

export function CompoundRegistryPanel({
  entries,
  onEntriesChange,
}: {
  entries: CompoundRegistryEntry[];
  onEntriesChange: (entries: CompoundRegistryEntry[]) => void;
}) {
  const [jsonText, setJsonText] = useState("");
  const [message, setMessage] = useState(
    "No compound registry action yet. Imported compound data remains user-supplied / unverified.",
  );
  const summary = getCompoundRegistrySummary(entries);

  function validateJson() {
    const result = validateCompoundRegistryJson(jsonText);

    if (!result.ok) {
      setMessage(result.error);
      return;
    }

    setMessage(
      `Compound registry JSON validates for ${result.entries.length} entry/entries. No external database was queried.`,
    );
  }

  function importRegistry() {
    const result = validateCompoundRegistryJson(jsonText);

    if (!result.ok) {
      setMessage(result.error);
      return;
    }

    onEntriesChange(result.entries);
    setMessage(
      "Imported compound registry entries as user-supplied / unverified metadata only. No missing parameters were fetched or estimated.",
    );
  }

  function exportRegistry() {
    setJsonText(exportCompoundRegistryJson(entries));
    setMessage(
      "Compound registry JSON exported into the text area as metadata only.",
    );
  }

  function clearRegistry() {
    onEntriesChange([]);
    setMessage("Imported compound registry entries cleared.");
  }

  function loadBlankExample() {
    setJsonText(getBlankCompoundRegistryExampleJson());
    setMessage(
      "Loaded blank example schema only: placeholder only, not real data, no parameters supplied.",
    );
  }

  return (
    <section aria-labelledby="compound-registry-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="compound-registry-title" style={sectionTitleStyle}>
            Compound Registry / Data Adapter
          </h2>
          <p style={bodyTextStyle}>{COMPOUND_REGISTRY_EXPLANATION}</p>
        </div>
        <span style={statusBadgeStyle}>user-supplied / unverified</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>Adapter boundary</h3>
        <p style={bodyTextStyle}>{COMPOUND_METADATA_NOT_VALIDATION_MESSAGE}</p>
        <p style={{ ...bodyTextStyle, marginTop: "8px" }}>
          Missing parameters remain missing / not supplied. The app does not
          fetch, infer, or estimate compound parameters.
        </p>
        <p style={{ ...bodyTextStyle, marginTop: "8px" }}>
          No external database was queried.
        </p>
      </section>

      <section style={noteGridStyle}>
        <InfoCard title="Future integration note" value={FUTURE_COMPOUND_ADAPTER_NOTE} />
        <InfoCard title="DrugBank caution" value={DRUGBANK_COMPOUND_CAUTION} />
      </section>

      <ReadinessSummary summary={summary} />

      <section style={exampleStyle}>
        <h3 style={subheadingStyle}>Blank example schema</h3>
        <p style={bodyTextStyle}>
          placeholder only; not a real compound record; no parameters supplied;
          not validated; not dosing guidance; not clinical evidence.
        </p>
      </section>

      <div style={buttonWrapStyle}>
        <button onClick={validateJson} style={buttonStyle} type="button">
          Validate compound registry JSON
        </button>
        <button onClick={importRegistry} style={buttonStyle} type="button">
          Import compound registry JSON
        </button>
        <button onClick={exportRegistry} style={buttonStyle} type="button">
          Export compound registry JSON
        </button>
        <button onClick={clearRegistry} style={buttonStyle} type="button">
          Clear imported compounds
        </button>
        <button onClick={loadBlankExample} style={buttonStyle} type="button">
          Load blank example schema
        </button>
      </div>

      <p aria-live="polite" style={messageStyle}>
        {message}
      </p>

      <section style={{ marginTop: "16px" }}>
        <label htmlFor="compound-registry-json" style={inputLabelStyle}>
          Compound registry JSON
        </label>
        <textarea
          id="compound-registry-json"
          onChange={(event) => setJsonText(event.target.value)}
          placeholder="Paste user-supplied compound registry JSON here. No APIs are called, and missing parameters are not fetched or estimated."
          style={textAreaStyle}
          value={jsonText}
        />
      </section>

      <section style={{ marginTop: "16px" }}>
        <h3 style={subheadingStyle}>Imported compound entries</h3>
        {entries.length === 0 ? (
          <p style={emptyStateStyle}>
            No imported compound registry entries. The MVP-3 and MVP-12
            benchmark panels remain unchanged.
          </p>
        ) : (
          <div style={cardGridStyle}>
            {entries.map((entry) => (
              <CompoundRegistryCard entry={entry} key={entry.compoundId} />
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

function ReadinessSummary({ summary }: { summary: CompoundRegistrySummary }) {
  const cells: Array<[string, number]> = [
    ["Total imported compounds", summary.totalImportedCompounds],
    [
      "Ready for educational adapter review",
      summary.compoundsReadyForEducationalSimulation,
    ],
    [
      "Missing required parameters",
      summary.compoundsMissingRequiredParameters,
    ],
    [
      "External identifiers only",
      summary.compoundsWithExternalIdentifiersOnly,
    ],
    ["Needing review", summary.compoundsNeedingReview],
    ["Rejected compounds", summary.compoundsRejected],
  ];

  return (
    <section aria-label="Compound Readiness Summary" style={summaryStyle}>
      {cells.map(([label, value]) => (
        <div key={label}>
          <div style={smallLabelStyle}>{label}</div>
          <p style={summaryValueStyle}>{value}</p>
        </div>
      ))}
    </section>
  );
}

function CompoundRegistryCard({ entry }: { entry: CompoundRegistryEntry }) {
  const readiness = getCompoundReadiness(entry);

  return (
    <article style={compoundCardStyle}>
      <div style={compoundCardHeaderStyle}>
        <div>
          <h4 style={compoundTitleStyle}>{entry.displayName}</h4>
          <p style={smallTextStyle}>{entry.compoundId}</p>
        </div>
        <span style={statusBadgeStyle}>{entry.verificationStatus}</span>
      </div>

      <dl style={metadataGridStyle}>
        <MetadataLine label="External IDs" value={formatExternalIds(entry)} />
        <MetadataLine label="Aliases" value={formatList(entry.aliases)} />
        <MetadataLine label="Compound class" value={formatNullable(entry.compoundClass)} />
        <MetadataLine label="Route support" value={formatRouteSupport(entry)} />
        <MetadataLine
          label="Supplied parameter count"
          value={String(readiness.suppliedParameterCount)}
        />
        <MetadataLine
          label="Missing required educational parameters"
          value={formatMissingParameters(readiness)}
        />
        <MetadataLine label="Provenance" value={entry.parameterProvenance} />
        <MetadataLine label="Limitations" value={formatNullable(entry.limitations)} />
      </dl>

      <section style={readinessStyle}>
        <h5 style={minorHeadingStyle}>Educational PBPK adapter readiness</h5>
        <p style={bodyTextStyle}>{readiness.message}</p>
        {readiness.externalIdsOnly ? (
          <p style={{ ...bodyTextStyle, marginTop: "8px" }}>
            {EXTERNAL_IDS_ONLY_MESSAGE}
          </p>
        ) : null}
        {!readiness.canAttemptEducationalSimulation ? (
          <p style={{ ...bodyTextStyle, marginTop: "8px" }}>
            {INSUFFICIENT_COMPOUND_PARAMETERS_MESSAGE}
          </p>
        ) : (
          <button style={adapterButtonStyle} type="button">
            Use in educational PBPK simulator
          </button>
        )}
      </section>
    </article>
  );
}

function InfoCard({ title, value }: { title: string; value: string }) {
  return (
    <section style={infoCardStyle}>
      <h3 style={subheadingStyle}>{title}</h3>
      <p style={bodyTextStyle}>{value}</p>
    </section>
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

function formatExternalIds(entry: CompoundRegistryEntry): string {
  const ids = [
    ["PubChem CID", entry.externalIds.pubchemCid],
    ["ChEMBL", entry.externalIds.chemblId],
    ["DrugBank", entry.externalIds.drugbankId],
    ["UNII", entry.externalIds.unii],
    ["CAS", entry.externalIds.casNumber],
  ]
    .filter(([, value]) => value !== null && value.trim().length > 0)
    .map(([label, value]) => `${label}: ${value}`);

  return ids.length > 0 ? ids.join("; ") : "Not supplied";
}

function formatList(values: string[]): string {
  return values.length > 0 ? values.join("; ") : "Not supplied";
}

function formatMissingParameters(readiness: CompoundRegistryReadiness): string {
  return readiness.missingRequiredParameters.length > 0
    ? readiness.missingRequiredParameters.join("; ")
    : "None for future educational adapter review";
}

function formatNullable(value: string | null): string {
  return value === null || value.trim() === "" ? "Not supplied" : value;
}

function formatRouteSupport(entry: CompoundRegistryEntry): string {
  const routes: string[] = [];

  if (entry.routeSupport.oral === true) {
    routes.push("oral");
  }

  if (entry.routeSupport.IV === true) {
    routes.push("IV");
  }

  if (entry.routeSupport.other !== null && entry.routeSupport.other.trim()) {
    routes.push(entry.routeSupport.other);
  }

  return routes.length > 0 ? routes.join("; ") : "Not supplied";
}

const adapterButtonStyle: CSSProperties = {
  border: "1px solid #2563eb",
  borderRadius: "6px",
  background: "#2563eb",
  color: "#ffffff",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 850,
  marginTop: "10px",
  padding: "8px 10px",
};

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
  gap: "8px",
  flexWrap: "wrap",
  marginTop: "16px",
};

const cardGridStyle: CSSProperties = {
  display: "grid",
  gap: "12px",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(360px, 100%), 1fr))",
};

const compoundCardHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
  marginBottom: "12px",
};

const compoundCardStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "14px",
};

const compoundTitleStyle: CSSProperties = {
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
  marginTop: "16px",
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

const infoCardStyle: CSSProperties = {
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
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

const noteGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))",
  gap: "10px",
  marginBottom: "16px",
};

const panelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "18px 20px",
};

const readinessStyle: CSSProperties = {
  border: "1px solid #bfdbfe",
  borderRadius: "8px",
  background: "#eff6ff",
  marginTop: "12px",
  padding: "12px",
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

const summaryStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
  gap: "10px",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const summaryValueStyle: CSSProperties = {
  margin: 0,
  color: "#1f2937",
  fontSize: "16px",
  fontWeight: 850,
  lineHeight: 1.25,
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
  marginBottom: "16px",
  padding: "12px",
};
