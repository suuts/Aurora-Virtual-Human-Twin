import type { CSSProperties } from "react";
import type { BenchmarkRunResult } from "../core/pbpkTypes";
import { getMassBalanceDiagnostics } from "./massBalanceModel";

export interface MassBalancePanelProps {
  result: BenchmarkRunResult;
  selectedTimeH: number;
}

const SEGMENT_COLORS: Record<string, string> = {
  Brain: "#7c3aed",
  "Cleared/unaccounted estimate": "#94a3b8",
  Cleared: "#64748b",
  Gut: "#0f766e",
  Kidney: "#0284c7",
  Liver: "#ca8a04",
  Plasma: "#2563eb",
};

function formatNumber(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return "Not available";
  }

  return value < 0.01 && value > 0 ? value.toExponential(2) : value.toFixed(2);
}

export function MassBalancePanel({ result, selectedTimeH }: MassBalancePanelProps) {
  const diagnostics = getMassBalanceDiagnostics(result, selectedTimeH);

  return (
    <section
      aria-labelledby="mass-balance-title"
      style={{
        border: "1px solid #e5eaf0",
        borderRadius: "8px",
        background: "#f8fafc",
        padding: "14px",
        marginBottom: "18px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "12px",
          flexWrap: "wrap",
          marginBottom: "12px",
        }}
      >
        <div>
          <h3
            id="mass-balance-title"
            style={{ margin: "0 0 4px", fontSize: "15px", lineHeight: 1.3 }}
          >
            Mass Balance / Exposure Summary
          </h3>
          <p style={noteStyle}>
            Selected simulated time: {formatNumber(diagnostics.selectedTimeH)} hours
          </p>
        </div>
        <p style={{ ...noteStyle, maxWidth: "440px" }}>
          Mass balance is simplified for educational PBPK visualization and is
          not a validated clinical accounting model.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "10px",
          marginBottom: "14px",
        }}
      >
        <DiagnosticValue label="Initial dose" unit="mg" value={diagnostics.initialDoseMg} />
        {diagnostics.visibleCompartments.map((compartment) => (
          <DiagnosticValue
            key={compartment.label}
            label={`${compartment.label} amount`}
            unit="mg"
            value={compartment.amountMg}
          />
        ))}
        <DiagnosticValue
          label={diagnostics.clearedLabel}
          unit="mg"
          value={diagnostics.clearedAmountMg}
        />
        <DiagnosticValue
          label="Total accounted amount"
          unit="mg"
          value={diagnostics.totalAccountedMg}
        />
        <DiagnosticValue
          label="Approximate percent accounted"
          unit="%"
          value={diagnostics.accountedPercent}
        />
      </div>

      <div
        aria-label="Relative mass distribution"
        style={{
          display: "flex",
          height: "18px",
          overflow: "hidden",
          border: "1px solid #cbd5e1",
          borderRadius: "999px",
          background: "#e5eaf0",
          marginBottom: "10px",
        }}
      >
        {diagnostics.segments.map((segment) => (
          <div
            key={segment.label}
            title={`${segment.label}: ${formatNumber(segment.amountMg)} mg`}
            style={{
              width: `${Math.max(0, segment.fraction * 100)}%`,
              background: SEGMENT_COLORS[segment.label] ?? "#64748b",
            }}
          />
        ))}
      </div>
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
        {diagnostics.segments.map((segment) => (
          <span key={segment.label} style={legendStyle}>
            <span
              aria-hidden="true"
              style={{
                width: "10px",
                height: "10px",
                borderRadius: "999px",
                background: SEGMENT_COLORS[segment.label] ?? "#64748b",
              }}
            />
            {segment.label}
          </span>
        ))}
      </div>

      <section>
        <h4 style={{ margin: "0 0 8px", fontSize: "14px", lineHeight: 1.3 }}>
          Exposure Summary
        </h4>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: "10px",
          }}
        >
          {diagnostics.exposureSummary.map((item) => (
            <DiagnosticValue
              key={item.label}
              label={item.label}
              unit={item.unit}
              value={item.value}
            />
          ))}
        </div>
        <p style={{ ...noteStyle, marginTop: "10px" }}>
          Brain concentration is not shown because the current educational output
          exposes brain amount, not a compartment concentration.
        </p>
      </section>
    </section>
  );
}

function DiagnosticValue({
  label,
  unit,
  value,
}: {
  label: string;
  unit: "%" | "mg" | "mg/L" | "h" | "mg*h/L";
  value: number | null;
}) {
  return (
    <div
      style={{
        border: "1px solid #e5eaf0",
        borderRadius: "8px",
        background: "#ffffff",
        padding: "10px 12px",
      }}
    >
      <div style={{ color: "#64748b", fontSize: "12px", lineHeight: 1.35 }}>
        {label}
      </div>
      <div
        style={{
          color: "#1f2937",
          fontSize: "15px",
          fontVariantNumeric: "tabular-nums",
          fontWeight: 750,
          lineHeight: 1.4,
        }}
      >
        {formatNumber(value)} {unit}
      </div>
    </div>
  );
}

const noteStyle: CSSProperties = {
  margin: 0,
  color: "#64748b",
  fontSize: "13px",
  lineHeight: 1.45,
};

const legendStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: "5px",
  color: "#475569",
  fontSize: "12px",
  lineHeight: 1.35,
};
