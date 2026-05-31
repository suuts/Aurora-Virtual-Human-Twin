import { useMemo, type CSSProperties } from "react";
import { getNearestSimulationPoint } from "../benchmarks/simulationTimepoints";
import type { ConcentrationTimeCurve } from "../core/pbpkTypes";
import { getCompartmentExposures } from "./compartmentMapModel";

export interface CompartmentMapPanelProps {
  compoundName: string;
  curve: ConcentrationTimeCurve | null;
  onSelectedTimeChange: (timeH: number) => void;
  selectedTimeH: number;
  simulationDurationH: number;
}

function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "Not available";
  }

  return value < 0.01 && value > 0 ? value.toExponential(2) : value.toFixed(2);
}

export function CompartmentMapPanel({
  compoundName,
  curve,
  onSelectedTimeChange,
  selectedTimeH,
  simulationDurationH,
}: CompartmentMapPanelProps) {
  const nearestPoint = useMemo(
    () => getNearestSimulationPoint(curve, selectedTimeH),
    [curve, selectedTimeH],
  );
  const compartments = useMemo(
    () => getCompartmentExposures(nearestPoint),
    [nearestPoint],
  );
  const sliderMaxH = Math.max(simulationDurationH, curve?.points.at(-1)?.timeH ?? 0, 0);

  return (
    <section
      aria-labelledby="compartment-map-title"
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
          marginBottom: "14px",
        }}
      >
        <div>
          <h3
            id="compartment-map-title"
            style={{ margin: "0 0 4px", fontSize: "15px", lineHeight: 1.3 }}
          >
            Simplified PBPK Compartment Map
          </h3>
          <p style={noteStyle}>{compoundName}</p>
        </div>
        <p style={{ ...noteStyle, maxWidth: "420px" }}>
          Educational simplified compartment visualization. Not anatomically
          complete and not clinically validated.
        </p>
      </div>

      <label
        style={{
          display: "grid",
          gap: "8px",
          marginBottom: "14px",
          color: "#334155",
          fontSize: "14px",
          fontWeight: 750,
        }}
      >
        <span>
          Simulation time: {formatNumber(nearestPoint?.timeH ?? selectedTimeH)} hours
        </span>
        <input
          aria-label="Simulation time scrubber"
          disabled={!nearestPoint || sliderMaxH <= 0}
          max={sliderMaxH}
          min={0}
          onChange={(event) => onSelectedTimeChange(Number(event.currentTarget.value))}
          step={sliderMaxH > 48 ? 0.25 : 0.05}
          type="range"
          value={Math.min(selectedTimeH, sliderMaxH)}
        />
      </label>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "10px",
        }}
      >
        {compartments.map((compartment) => {
          const intensityPercent = Math.round(compartment.intensity * 100);

          return (
            <section
              key={compartment.name}
              style={{
                border: "1px solid #d8dee6",
                borderRadius: "8px",
                background: "#ffffff",
                padding: "12px",
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "999px",
                  border: "1px solid #bfdbfe",
                  background: `rgba(37, 99, 235, ${0.12 + compartment.intensity * 0.72})`,
                  marginBottom: "10px",
                }}
              />
              <h4 style={{ margin: "0 0 6px", fontSize: "14px", lineHeight: 1.3 }}>
                {compartment.name}
              </h4>
              <p style={metricStyle}>
                Amount: {formatNumber(compartment.amountMg)} mg
              </p>
              {compartment.concentrationMgPerL !== undefined ? (
                <p style={metricStyle}>
                  Concentration: {formatNumber(compartment.concentrationMgPerL)} mg/L
                </p>
              ) : null}
              <div
                aria-label={`${compartment.name} relative exposure ${intensityPercent}%`}
                style={{
                  height: "8px",
                  borderRadius: "999px",
                  background: "#e5eaf0",
                  marginTop: "10px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${intensityPercent}%`,
                    height: "100%",
                    background: "#2563eb",
                  }}
                />
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}

const noteStyle: CSSProperties = {
  margin: 0,
  color: "#64748b",
  fontSize: "13px",
  lineHeight: 1.45,
};

const metricStyle: CSSProperties = {
  margin: "0 0 4px",
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.4,
};
