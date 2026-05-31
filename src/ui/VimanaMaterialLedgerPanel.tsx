import type { CSSProperties } from "react";
import {
  getVimanaMaterialLedgerShell,
  type MaterialLedgerStatus,
} from "./vimanaMaterialLedgerModel";

const STATUS_STYLES: Record<MaterialLedgerStatus, CSSProperties> = {
  "Not evaluated": {
    background: "#f1f5f9",
    borderColor: "#cbd5e1",
    color: "#475569",
  },
  "Requires assay": {
    background: "#eff6ff",
    borderColor: "#bfdbfe",
    color: "#1d4ed8",
  },
  "Boundary concern": {
    background: "#fef3c7",
    borderColor: "#fcd34d",
    color: "#92400e",
  },
  "Comparator needed": {
    background: "#f5f3ff",
    borderColor: "#ddd6fe",
    color: "#6d28d9",
  },
  "Candidate strength": {
    background: "#ecfdf5",
    borderColor: "#a7f3d0",
    color: "#047857",
  },
};

export function VimanaMaterialLedgerPanel() {
  const shell = getVimanaMaterialLedgerShell();

  return (
    <section aria-labelledby="vimana-ledger-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h3 id="vimana-ledger-title" style={sectionTitleStyle}>
            {shell.title}
          </h3>
          <p style={bodyTextStyle}>{shell.conceptualBarLabel}</p>
        </div>
        <StatusChip status="Not evaluated" />
      </div>

      <section style={{ ...ruleBoxStyle, marginBottom: "14px" }}>
        <h4 style={subheadingStyle}>Planning Frame</h4>
        <ul style={listStyle}>
          {shell.scientificFraming.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>

      <section style={{ marginBottom: "14px" }}>
        <h4 style={subheadingStyle}>Conceptual Stacked Ledger</h4>
        <p style={{ ...bodyTextStyle, marginBottom: "10px" }}>
          {shell.conceptualBarLabel}
        </p>
        <div aria-label={shell.conceptualBarLabel} style={ledgerBarStyle}>
          {shell.ledgers.map((ledger) => (
            <div key={ledger.materialClassName} style={ledgerSegmentStyle}>
              {ledger.materialClassName}
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: "14px" }}>
        <h4 style={subheadingStyle}>Route Categories</h4>
        <div style={chipWrapStyle}>
          {shell.routeCategories.map((route) => (
            <span key={route} style={chipStyle}>
              {route}
            </span>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: "14px" }}>
        <h4 style={subheadingStyle}>Qualitative Status Labels</h4>
        <div style={chipWrapStyle}>
          {shell.statusChips.map((status) => (
            <StatusChip key={status} status={status} />
          ))}
        </div>
      </section>

      <section style={{ marginBottom: "16px" }}>
        <h4 style={subheadingStyle}>Conceptual Ledgers</h4>
        <div style={ledgerGridStyle}>
          {shell.ledgers.map((ledger) => (
            <article key={ledger.materialClassName} style={ledgerCardStyle}>
              <div style={ledgerCardHeaderStyle}>
                <h5 style={cardTitleStyle}>{ledger.materialClassName}</h5>
                <div>
                  <div style={smallLabelStyle}>Current evidence status</div>
                  <StatusChip status={ledger.currentEvidenceStatus} />
                </div>
              </div>
              <DetailLine label="What it represents" value={ledger.represents} />
              <div style={{ marginBottom: "10px" }}>
                <div style={smallLabelStyle}>Possible readouts / assays</div>
                <div style={chipWrapStyle}>
                  {ledger.possibleReadouts.map((readout) => (
                    <span key={readout} style={chipStyle}>
                      {readout}
                    </span>
                  ))}
                </div>
              </div>
              <DetailLine
                label="Possible clearance or retention route"
                value={ledger.clearanceOrRetentionRoute}
              />
            </article>
          ))}
        </div>
      </section>

      <div style={twoColumnStyle}>
        <section style={ruleBoxStyle}>
          <h4 style={subheadingStyle}>What would be needed to quantify this?</h4>
          <ul style={listStyle}>
            {shell.quantificationNeeds.map((need) => (
              <li key={need}>{need}</li>
            ))}
          </ul>
        </section>

        <section style={ruleBoxStyle}>
          <h4 style={subheadingStyle}>Comparison Baselines</h4>
          <ul style={listStyle}>
            {shell.comparisonBaselines.map((baseline) => (
              <li key={baseline}>{baseline}</li>
            ))}
          </ul>
        </section>
      </div>

      <section style={{ ...warningStyle, marginTop: "14px" }}>
        <h4 style={subheadingStyle}>Why this matters</h4>
        <p style={bodyTextStyle}>{shell.whyThisMatters}</p>
      </section>
    </section>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: "10px" }}>
      <div style={smallLabelStyle}>{label}</div>
      <p style={bodyTextStyle}>{value}</p>
    </div>
  );
}

function StatusChip({ status }: { status: MaterialLedgerStatus }) {
  return (
    <span
      style={{
        ...STATUS_STYLES[status],
        display: "inline-flex",
        alignItems: "center",
        border: "1px solid",
        borderRadius: "999px",
        fontSize: "12px",
        fontWeight: 800,
        lineHeight: 1.2,
        padding: "4px 9px",
      }}
    >
      {status}
    </span>
  );
}

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const cardTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const chipStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#ffffff",
  color: "#334155",
  fontSize: "12px",
  fontWeight: 700,
  lineHeight: 1.25,
  padding: "4px 8px",
};

const chipWrapStyle: CSSProperties = {
  display: "flex",
  gap: "7px",
  flexWrap: "wrap",
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "14px",
};

const ledgerBarStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(118px, 1fr))",
  gap: "6px",
};

const ledgerCardHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
  marginBottom: "8px",
};

const ledgerCardStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "12px",
};

const ledgerGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
  gap: "12px",
};

const ledgerSegmentStyle: CSSProperties = {
  alignItems: "center",
  background: "#eff6ff",
  border: "1px solid #bfdbfe",
  borderRadius: "6px",
  color: "#1d4ed8",
  display: "flex",
  fontSize: "12px",
  fontWeight: 800,
  justifyContent: "center",
  minHeight: "42px",
  padding: "8px",
  textAlign: "center",
};

const listStyle: CSSProperties = {
  margin: 0,
  paddingLeft: "20px",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const panelStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  background: "#fbfdff",
  padding: "16px",
};

const ruleBoxStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "17px",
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

const subheadingStyle: CSSProperties = {
  margin: "0 0 10px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const twoColumnStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
  gap: "12px",
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};
