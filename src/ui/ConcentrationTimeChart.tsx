import type { CSSProperties } from "react";
import type { ConcentrationTimeCurve } from "../core/pbpkTypes";
import { buildConcentrationCurveChartModel } from "./concentrationCurveChartModel";

export interface ConcentrationTimeChartProps {
  compoundName: string;
  curve: ConcentrationTimeCurve | null;
  selectedTimeH: number;
}

function formatCmax(value: number): string {
  return value < 0.01 && value > 0 ? value.toExponential(2) : value.toFixed(2);
}

export function ConcentrationTimeChart({
  compoundName,
  curve,
  selectedTimeH,
}: ConcentrationTimeChartProps) {
  const chart = buildConcentrationCurveChartModel(curve, selectedTimeH);

  return (
    <section
      aria-labelledby="concentration-chart-title"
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
          marginBottom: "10px",
        }}
      >
        <div>
          <h3
            id="concentration-chart-title"
            style={{ margin: "0 0 4px", fontSize: "15px", lineHeight: 1.3 }}
          >
            Simulated educational concentration-time curve
          </h3>
          <p style={chartNoteStyle}>{compoundName}</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={chartNoteStyle}>
            Educational model output only. Not clinically validated.
          </p>
          <p style={{ ...chartNoteStyle, fontWeight: 750 }}>
            Selected time: {selectedTimeH.toFixed(2)} h
          </p>
        </div>
      </div>

      {chart ? (
        <div style={{ overflowX: "auto" }}>
          <svg
            aria-label={`${compoundName} simulated plasma concentration over time`}
            role="img"
            style={{
              display: "block",
              maxWidth: "100%",
              minWidth: "620px",
              height: "auto",
            }}
            viewBox={`0 0 ${chart.width} ${chart.height}`}
          >
            <rect
              x="0"
              y="0"
              width={chart.width}
              height={chart.height}
              fill="#ffffff"
              rx="8"
            />

            {chart.yTicks.map((tick) => (
              <g key={`y-${tick.label}`}>
                <line
                  x1="62"
                  x2={chart.width - 26}
                  y1={tick.y}
                  y2={tick.y}
                  stroke="#e5eaf0"
                  strokeWidth="1"
                />
                <text
                  x="52"
                  y={(tick.y ?? 0) + 4}
                  fill="#64748b"
                  fontSize="11"
                  textAnchor="end"
                >
                  {tick.label}
                </text>
              </g>
            ))}

            <line
              x1="62"
              x2={chart.width - 26}
              y1={chart.height - 46}
              y2={chart.height - 46}
              stroke="#94a3b8"
              strokeWidth="1.25"
            />
            <line
              x1="62"
              x2="62"
              y1="38"
              y2={chart.height - 46}
              stroke="#94a3b8"
              strokeWidth="1.25"
            />

            {chart.xTicks.map((tick) => (
              <g key={`x-${tick.label}`}>
                <line
                  x1={tick.x}
                  x2={tick.x}
                  y1={chart.height - 46}
                  y2={chart.height - 40}
                  stroke="#94a3b8"
                  strokeWidth="1"
                />
                <text
                  x={tick.x}
                  y={chart.height - 24}
                  fill="#64748b"
                  fontSize="11"
                  textAnchor="middle"
                >
                  {tick.label}
                </text>
              </g>
            ))}

            <path
              d={chart.linePath}
              fill="none"
              stroke="#2563eb"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
            />

            <line
              x1={chart.selectedTimeMarkerX}
              x2={chart.selectedTimeMarkerX}
              y1="38"
              y2={chart.height - 46}
              stroke="#0f766e"
              strokeDasharray="4 4"
              strokeWidth="1.75"
            />
            <circle
              cx={chart.selectedPoint.x}
              cy={chart.selectedPoint.y}
              fill="#0f766e"
              r="5"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <text
              x={Math.min(Math.max(chart.selectedTimeMarkerX + 8, 84), chart.width - 132)}
              y="32"
              fill="#0f766e"
              fontSize="12"
              fontWeight="700"
            >
              {chart.selectedPoint.timeH.toFixed(2)} h
            </text>

            <circle
              cx={chart.cmax.x}
              cy={chart.cmax.y}
              fill="#ffffff"
              r="5"
              stroke="#dc2626"
              strokeWidth="2"
            />
            <text
              x={Math.min(Math.max(chart.cmax.x + 10, 84), chart.width - 142)}
              y={Math.max(chart.cmax.y - 10, 22)}
              fill="#991b1b"
              fontSize="12"
              fontWeight="700"
            >
              Cmax {formatCmax(chart.cmax.concentrationMgPerL)} mg/L
            </text>

            <text
              x={chart.width / 2}
              y={chart.height - 5}
              fill="#334155"
              fontSize="12"
              fontWeight="700"
              textAnchor="middle"
            >
              {chart.xAxisLabel}
            </text>
            <text
              fill="#334155"
              fontSize="12"
              fontWeight="700"
              textAnchor="middle"
              transform={`translate(14 ${chart.height / 2}) rotate(-90)`}
            >
              {chart.yAxisLabel}
            </text>
          </svg>
        </div>
      ) : (
        <p style={chartNoteStyle}>
          Simulated curve data is unavailable for this benchmark result.
        </p>
      )}
    </section>
  );
}

const chartNoteStyle: CSSProperties = {
  margin: 0,
  color: "#64748b",
  fontSize: "13px",
  lineHeight: 1.45,
};
