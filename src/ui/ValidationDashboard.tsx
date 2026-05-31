import type { CSSProperties } from "react";
import type { BenchmarkRunResult, ValidationStatus } from "../core/pbpkTypes";

export interface ValidationDashboardProps {
  onSelectResult?: (result: BenchmarkRunResult) => void;
  results: BenchmarkRunResult[];
  selectedBenchmarkId?: string;
}

const STATUS_STYLES: Record<ValidationStatus, CSSProperties> = {
  pass: {
    background: "#dcfce7",
    borderColor: "#86efac",
    color: "#166534",
  },
  warn: {
    background: "#fef3c7",
    borderColor: "#fcd34d",
    color: "#92400e",
  },
  fail: {
    background: "#fee2e2",
    borderColor: "#fca5a5",
    color: "#991b1b",
  },
  "not-evaluated": {
    background: "#f1f5f9",
    borderColor: "#cbd5e1",
    color: "#475569",
  },
};

function formatNumber(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return "Not available";
  }

  return value < 0.01 && value > 0 ? value.toExponential(2) : value.toFixed(2);
}

function statusLabel(status: ValidationStatus): string {
  switch (status) {
    case "pass":
      return "Pass";
    case "warn":
      return "Warn";
    case "fail":
      return "Fail";
    case "not-evaluated":
      return "Not evaluated";
  }
}

function StatusBadge({ status }: { status: ValidationStatus }) {
  return (
    <span
      style={{
        ...STATUS_STYLES[status],
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: "58px",
        border: "1px solid",
        borderRadius: "999px",
        padding: "3px 9px",
        fontSize: "12px",
        fontWeight: 700,
        lineHeight: 1.25,
      }}
    >
      {statusLabel(status)}
    </span>
  );
}

function MetricCell({
  value,
  unit,
  status,
}: {
  value: number | null;
  unit: string;
  status: ValidationStatus;
}) {
  return (
    <div style={{ display: "grid", gap: "6px" }}>
      <span style={{ fontVariantNumeric: "tabular-nums" }}>
        {formatNumber(value)} {unit}
      </span>
      <StatusBadge status={status} />
    </div>
  );
}

export function ValidationDashboard({
  onSelectResult,
  results,
  selectedBenchmarkId,
}: ValidationDashboardProps) {
  return (
    <section
      aria-labelledby="validation-dashboard-title"
      style={{
        background: "#ffffff",
        border: "1px solid #d8dee6",
        borderRadius: "8px",
        boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: "16px",
          padding: "20px 22px",
          borderBottom: "1px solid #e5eaf0",
          flexWrap: "wrap",
        }}
      >
        <div>
          <h2
            id="validation-dashboard-title"
            style={{ margin: "0 0 6px", fontSize: "21px", lineHeight: 1.3 }}
          >
            Validation Dashboard
          </h2>
          <p style={{ margin: 0, color: "#64748b", fontSize: "14px", lineHeight: 1.5 }}>
            {results.length} deterministic educational benchmark
            {results.length === 1 ? "" : "s"} generated from the headless PBPK
            validation runner.
          </p>
        </div>
        <div
          aria-label="Validation status legend"
          style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
        >
          <StatusBadge status="pass" />
          <StatusBadge status="warn" />
          <StatusBadge status="fail" />
          <StatusBadge status="not-evaluated" />
        </div>
      </div>

      <div
        aria-label="Scrollable validation benchmark table"
        style={{
          overflowX: "auto",
          overscrollBehaviorX: "contain",
          paddingBottom: "2px",
        }}
        tabIndex={0}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            minWidth: "900px",
            fontSize: "14px",
          }}
        >
          <thead>
            <tr>
              {["Compound", "Cmax", "Tmax", "AUC", "Half-life", "Overall"].map(
                (heading) => (
                  <th
                    key={heading}
                    scope="col"
                    style={{
                      padding: "13px 16px",
                      textAlign: "left",
                      background: "#f8fafc",
                      borderBottom: "1px solid #e5eaf0",
                      color: "#334155",
                      fontSize: "12px",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                    }}
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {results.map((result) => {
              const selected = result.benchmarkId === selectedBenchmarkId;

              return (
                <tr
                  key={result.benchmarkId}
                  aria-selected={selected}
                  onClick={() => onSelectResult?.(result)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onSelectResult?.(result);
                    }
                  }}
                  tabIndex={onSelectResult ? 0 : undefined}
                  style={{
                    background: selected ? "#eaf2ff" : "#ffffff",
                    boxShadow: selected ? "inset 4px 0 0 #2563eb" : "none",
                    cursor: onSelectResult ? "pointer" : "default",
                    outline: selected ? "2px solid #bfdbfe" : "none",
                    outlineOffset: "-2px",
                  }}
                >
                  <th
                    scope="row"
                    style={{
                      padding: "16px",
                      borderBottom: "1px solid #edf1f5",
                      textAlign: "left",
                      fontSize: "15px",
                      fontWeight: 750,
                      color: "#1f2937",
                      verticalAlign: "top",
                    }}
                  >
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      {result.compoundName}
                      {selected ? <span style={selectedBadgeStyle}>Selected</span> : null}
                    </span>
                  </th>
                  <td style={cellStyle}>
                    <MetricCell
                      value={result.metrics.cmax.predicted}
                      unit="mg/L"
                      status={result.metrics.cmax.status}
                    />
                  </td>
                  <td style={cellStyle}>
                    <MetricCell
                      value={result.metrics.tmax.predicted}
                      unit="h"
                      status={result.metrics.tmax.status}
                    />
                  </td>
                  <td style={cellStyle}>
                    <MetricCell
                      value={result.metrics.auc.predicted}
                      unit="mg*h/L"
                      status={result.metrics.auc.status}
                    />
                  </td>
                  <td style={cellStyle}>
                    <MetricCell
                      value={result.metrics.halfLife.predicted}
                      unit="h"
                      status={result.metrics.halfLife.status}
                    />
                  </td>
                  <td style={cellStyle}>
                    <StatusBadge status={result.overallStatus} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const cellStyle: CSSProperties = {
  padding: "16px",
  borderBottom: "1px solid #edf1f5",
  color: "#334155",
  lineHeight: 1.45,
  verticalAlign: "top",
};

const selectedBadgeStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #bfdbfe",
  borderRadius: "999px",
  background: "#ffffff",
  color: "#1d4ed8",
  fontSize: "11px",
  fontWeight: 800,
  lineHeight: 1.2,
  padding: "3px 7px",
};
