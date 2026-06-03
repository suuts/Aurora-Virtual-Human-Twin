import { useMemo, useState, type CSSProperties, type KeyboardEvent } from "react";
import type { ConcentrationTimeCurve } from "../core/pbpkTypes";
import type { BodyAtlasCompartmentName } from "./bodyAtlasModel";
import {
  getThreeBodyPrototypeModel,
  type ThreeBodyMarker,
} from "./threeBodyModel";
import { MODEL_ASSET_EXTERNAL_LOADING_DISABLED_NOTE } from "./models/modelAssetRegistryModel";

export interface ThreeSyntheticBodyPanelProps {
  compoundName: string;
  curve: ConcentrationTimeCurve | null;
  selectedTimeH: number;
}

const MARKER_LAYOUT: Record<
  BodyAtlasCompartmentName,
  {
    anchor: "middle" | "start" | "end";
    labelLines: string[];
    labelX: number;
    labelY: number;
    x: number;
    y: number;
  }
> = {
  Brain: {
    anchor: "middle",
    labelLines: ["Brain"],
    labelX: 260,
    labelY: 66,
    x: 260,
    y: 94,
  },
  "Plasma / central circulation": {
    anchor: "start",
    labelLines: ["Plasma / central", "circulation"],
    labelX: 286,
    labelY: 176,
    x: 260,
    y: 214,
  },
  Gut: {
    anchor: "middle",
    labelLines: ["Gut"],
    labelX: 260,
    labelY: 338,
    x: 260,
    y: 306,
  },
  Kidney: {
    anchor: "start",
    labelLines: ["Kidney"],
    labelX: 366,
    labelY: 260,
    x: 360,
    y: 232,
  },
  Liver: {
    anchor: "end",
    labelLines: ["Liver"],
    labelX: 154,
    labelY: 238,
    x: 162,
    y: 210,
  },
};

const SCHEMATIC_3D_DISCLAIMER = "Schematic 3D compartment view only; not anatomical.";

function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "Not available";
  }

  return value < 0.01 && value > 0 ? value.toExponential(2) : value.toFixed(2);
}

function markerOpacity(intensity: number, active: boolean): number {
  return Math.min(0.96, 0.36 + intensity * 0.46 + (active ? 0.14 : 0));
}

function markerRadius(marker: ThreeBodyMarker): number {
  return 15 + marker.intensity * 19;
}

function glowRadius(marker: ThreeBodyMarker): number {
  return markerRadius(marker) + 10 + marker.intensity * 12;
}

export function getNextSelectedThreeCompartment(
  currentLabel: BodyAtlasCompartmentName,
  requestedLabel: BodyAtlasCompartmentName,
): BodyAtlasCompartmentName {
  return requestedLabel ?? currentLabel;
}

export function ThreeSyntheticBodyPanel({
  compoundName,
  curve,
  selectedTimeH,
}: ThreeSyntheticBodyPanelProps) {
  const model = useMemo(
    () => getThreeBodyPrototypeModel(curve, selectedTimeH),
    [curve, selectedTimeH],
  );
  const [selectedLabel, setSelectedLabel] =
    useState<BodyAtlasCompartmentName>("Plasma / central circulation");
  const [hoveredLabel, setHoveredLabel] = useState<BodyAtlasCompartmentName | null>(
    null,
  );
  const activeLabel = hoveredLabel ?? selectedLabel;
  const selectedMarker =
    model.markers.find((marker) => marker.label === activeLabel) ?? model.markers[0];
  const renderedTimeH = model.selectedTimeH ?? selectedTimeH;

  function selectMarker(label: BodyAtlasCompartmentName) {
    setSelectedLabel((currentLabel) =>
      getNextSelectedThreeCompartment(currentLabel, label),
    );
  }

  function handleKeyDown(
    event: KeyboardEvent<SVGGElement>,
    label: BodyAtlasCompartmentName,
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectMarker(label);
    }
  }

  function markerInteraction(marker: ThreeBodyMarker) {
    return {
      "aria-label": `Select ${marker.label}, ${formatNumber(marker.amountMg)} mg, ${marker.exposureBand}`,
      "data-three-compartment": marker.label,
      onBlur: () => setHoveredLabel(null),
      onClick: () => selectMarker(marker.label),
      onFocus: () => setHoveredLabel(marker.label),
      onKeyDown: (event: KeyboardEvent<SVGGElement>) =>
        handleKeyDown(event, marker.label),
      onMouseEnter: () => setHoveredLabel(marker.label),
      onMouseLeave: () => setHoveredLabel(null),
      role: "button",
      tabIndex: 0,
    };
  }

  return (
    <section aria-labelledby="three-body-title" style={panelStyle}>
      <div style={panelHeaderStyle}>
        <div>
          <h3 id="three-body-title" style={panelTitleStyle}>
            3D Synthetic Body Prototype
          </h3>
          <p style={noteStyle}>
            Procedural fallback schematic for {compoundName} at{" "}
            {formatNumber(renderedTimeH)} hours.
          </p>
        </div>
        <p style={{ ...noteStyle, maxWidth: "460px" }}>
          3D body is a schematic educational visualization only. It is not
          anatomically complete, not diagnostic, and not clinically validated.
        </p>
      </div>

      <div style={layoutStyle}>
        <div style={visualFrameStyle}>
          <svg
            aria-label={`${compoundName} schematic 3D synthetic body at ${formatNumber(
              renderedTimeH,
            )} hours`}
            data-model-source={model.metadata.modelSource}
            role="img"
            style={svgStyle}
            viewBox="0 0 520 420"
          >
            <defs>
              <radialGradient id="three-shell-gradient" cx="44%" cy="24%" r="72%">
                <stop offset="0%" stopColor="#eff6ff" stopOpacity="0.94" />
                <stop offset="55%" stopColor="#bfdbfe" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.12" />
              </radialGradient>
              <linearGradient id="three-column-gradient" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.28" />
                <stop offset="50%" stopColor="#2563eb" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#60a5fa" stopOpacity="0.28" />
              </linearGradient>
              <filter id="three-node-glow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="9" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect
              fill="#ffffff"
              height="402"
              rx="16"
              stroke="#e5eaf0"
              width="502"
              x="9"
              y="9"
            />
            <ellipse
              cx="260"
              cy="92"
              fill="url(#three-shell-gradient)"
              rx="48"
              ry="54"
              stroke="#bfdbfe"
              strokeWidth="2"
            />
            <path
              d="M192 158 C197 113 228 100 260 100 C292 100 323 113 328 158 C342 263 313 358 260 382 C207 358 178 263 192 158 Z"
              fill="url(#three-shell-gradient)"
              stroke="#bfdbfe"
              strokeWidth="2"
            />
            <ellipse
              cx="260"
              cy="225"
              fill="#ffffff"
              opacity="0.34"
              rx="92"
              ry="145"
            />
            <path
              d="M260 134 C270 180 270 254 260 332 C250 254 250 180 260 134 Z"
              fill="url(#three-column-gradient)"
              stroke="#2563eb"
              strokeOpacity="0.24"
              strokeWidth="1.5"
            />
            <path
              d="M178 212 C206 197 230 196 252 208"
              fill="none"
              stroke="#dbeafe"
              strokeLinecap="round"
              strokeWidth="3"
            />
            <path
              d="M268 230 C298 222 325 224 350 238"
              fill="none"
              stroke="#dbeafe"
              strokeLinecap="round"
              strokeWidth="3"
            />

            {model.markers.map((marker) => {
              const layout = MARKER_LAYOUT[marker.label];
              const active = marker.label === activeLabel;
              const radius = markerRadius(marker);
              const glow = glowRadius(marker);

              return (
                <g
                  key={marker.label}
                  {...markerInteraction(marker)}
                  style={interactiveMarkerStyle}
                >
                  <circle
                    aria-hidden="true"
                    cx={layout.x}
                    cy={layout.y}
                    fill={marker.color}
                    filter="url(#three-node-glow)"
                    opacity={0.1 + marker.intensity * 0.2}
                    r={glow}
                  />
                  {active ? (
                    <circle
                      aria-hidden="true"
                      cx={layout.x}
                      cy={layout.y}
                      fill="none"
                      opacity="0.9"
                      r={radius + 8}
                      stroke="#1d4ed8"
                      strokeDasharray="4 4"
                      strokeWidth="2"
                    />
                  ) : null}
                  <circle
                    cx={layout.x}
                    cy={layout.y}
                    fill={marker.color}
                    opacity={markerOpacity(marker.intensity, active)}
                    r={radius}
                    stroke={active ? "#1d4ed8" : "#ffffff"}
                    strokeWidth={active ? 4 : 2}
                  />
                  <ellipse
                    aria-hidden="true"
                    cx={layout.x - radius * 0.25}
                    cy={layout.y - radius * 0.28}
                    fill="#ffffff"
                    opacity="0.36"
                    rx={Math.max(4, radius * 0.34)}
                    ry={Math.max(3, radius * 0.22)}
                  />
                  <circle
                    cx={layout.x}
                    cy={layout.y}
                    fill="transparent"
                    r={Math.max(32, radius + 12)}
                  />
                  <SvgTextLines
                    anchor={layout.anchor}
                    color={active ? "#1d4ed8" : "#334155"}
                    fontSize={12}
                    fontWeight={800}
                    lines={layout.labelLines}
                    x={layout.labelX}
                    y={layout.labelY}
                  />
                </g>
              );
            })}
          </svg>
          <p style={{ ...noteStyle, marginTop: "10px", textAlign: "center" }}>
            Procedural fallback model. Node size and brightness follow the
            selected-time simulated compartment exposure.
          </p>
        </div>

        <div style={sidePanelStyle}>
          <section aria-live="polite" style={detailPanelStyle}>
            <span style={detailEyebrowStyle}>Selected 3D compartment</span>
            <h4 style={detailTitleStyle}>{selectedMarker?.label ?? "Not available"}</h4>
            <dl style={detailGridStyle}>
              <div>
                <dt style={detailTermStyle}>Selected-time amount</dt>
                <dd style={detailValueStyle}>
                  {formatNumber(selectedMarker?.amountMg)} mg
                </dd>
              </div>
              <div>
                <dt style={detailTermStyle}>Selected-time concentration</dt>
                <dd style={detailValueStyle}>
                  {selectedMarker?.concentrationMgPerL === null ||
                  selectedMarker?.concentrationMgPerL === undefined
                    ? "Not available"
                    : `${formatNumber(selectedMarker.concentrationMgPerL)} mg/L`}
                </dd>
              </div>
              <div>
                <dt style={detailTermStyle}>Exposure level</dt>
                <dd style={detailValueStyle}>
                  {selectedMarker?.exposureBand ?? "low simulated exposure"}
                </dd>
              </div>
            </dl>
            <p style={disclaimerStyle}>{SCHEMATIC_3D_DISCLAIMER}</p>
          </section>

          <section aria-label="3D exposure legend" style={legendPanelStyle}>
            <h4 style={legendTitleStyle}>3D Exposure Legend</h4>
            <div style={legendGridStyle}>
              <LegendSwatch label="low simulated exposure" opacity={0.28} size={14} />
              <LegendSwatch label="moderate simulated exposure" opacity={0.58} size={20} />
              <LegendSwatch label="high simulated exposure" opacity={0.94} size={28} />
            </div>
            <p style={{ ...noteStyle, marginTop: "10px" }}>
              Brighter and larger nodes indicate higher simulated exposure at the
              selected time.
            </p>
          </section>

          <section aria-label="3D model metadata" style={metadataPanelStyle}>
            <h4 style={legendTitleStyle}>Model Metadata</h4>
            <dl style={metadataGridStyle}>
              <MetadataLine label="Source" value={model.metadata.modelSource} />
              <MetadataLine label="Model" value={model.metadata.modelName} />
              <MetadataLine
                label="Precision"
                value={model.metadata.anatomicalPrecision}
              />
              <MetadataLine
                label="License status"
                value={model.metadata.licenseStatus}
              />
              <MetadataLine label="License" value={model.metadata.licenseNote} />
              <MetadataLine
                label="Attribution"
                value={model.metadata.attributionNote}
              />
              <MetadataLine
                label="Scientific-use boundary"
                value={model.metadata.scientificUseBoundary}
              />
            </dl>
          </section>

          <section style={assetNoteStyle}>
            <h4 style={legendTitleStyle}>Asset Pipeline Note</h4>
            <p style={noteStyle}>
              Future GLB/GLTF models may be added only if licensing,
              attribution, and scientific-use boundaries are clear. The fallback
              model remains schematic.
            </p>
            <p style={{ ...noteStyle, marginTop: "8px" }}>
              {MODEL_ASSET_EXTERNAL_LOADING_DISABLED_NOTE}
            </p>
          </section>

          <div aria-label="3D compartment selector" style={markerListStyle}>
            {model.markers.map((marker) => {
              const selected = marker.label === selectedLabel;

              return (
                <button
                  key={marker.label}
                  aria-label={`Select ${marker.label} 3D compartment`}
                  onBlur={() => setHoveredLabel(null)}
                  onClick={() => selectMarker(marker.label)}
                  onFocus={() => setHoveredLabel(marker.label)}
                  onMouseEnter={() => setHoveredLabel(marker.label)}
                  onMouseLeave={() => setHoveredLabel(null)}
                  style={{
                    ...markerRowStyle,
                    borderColor: selected ? "#2563eb" : "#e5eaf0",
                    background: selected ? "#eff6ff" : "#ffffff",
                    boxShadow: selected ? "inset 4px 0 0 #2563eb" : "none",
                  }}
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: `${14 + marker.intensity * 18}px`,
                      height: `${14 + marker.intensity * 18}px`,
                      border: `1px solid ${marker.color}`,
                      borderRadius: "999px",
                      background: marker.color,
                      boxShadow: `0 0 ${5 + marker.intensity * 10}px ${marker.color}`,
                      opacity: markerOpacity(marker.intensity, marker.label === activeLabel),
                    }}
                  />
                  <span style={{ flex: "1 1 130px" }}>{marker.label}</span>
                  <span style={amountStyle}>{formatNumber(marker.amountMg)} mg</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function LegendSwatch({
  label,
  opacity,
  size,
}: {
  label: string;
  opacity: number;
  size: number;
}) {
  return (
    <span style={legendSwatchStyle}>
      <span
        aria-hidden="true"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          border: "1px solid #2563eb",
          borderRadius: "999px",
          background: "#2563eb",
          opacity,
        }}
      />
      {label}
    </span>
  );
}

function SvgTextLines({
  anchor,
  color,
  fontSize,
  fontWeight,
  lines,
  x,
  y,
}: {
  anchor: "middle" | "start" | "end";
  color: string;
  fontSize: number;
  fontWeight: number;
  lines: string[];
  x: number;
  y: number;
}) {
  return (
    <text
      fill={color}
      fontSize={fontSize}
      fontWeight={fontWeight}
      textAnchor={anchor}
      x={x}
      y={y}
    >
      {lines.map((line, index) => (
        <tspan key={line} x={x} dy={index === 0 ? 0 : 14}>
          {line}
        </tspan>
      ))}
    </text>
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

const amountStyle: CSSProperties = {
  color: "#334155",
  fontVariantNumeric: "tabular-nums",
  fontWeight: 800,
};

const assetNoteStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};

const detailEyebrowStyle: CSSProperties = {
  color: "#1d4ed8",
  display: "block",
  fontSize: "11px",
  fontWeight: 850,
  letterSpacing: "0.04em",
  marginBottom: "5px",
  textTransform: "uppercase",
};

const detailGridStyle: CSSProperties = {
  display: "grid",
  gap: "8px",
  gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
  margin: 0,
};

const detailPanelStyle: CSSProperties = {
  border: "1px solid #bfdbfe",
  borderRadius: "8px",
  background: "#eff6ff",
  padding: "13px",
};

const detailTermStyle: CSSProperties = {
  color: "#475569",
  fontSize: "12px",
  lineHeight: 1.35,
  marginBottom: "3px",
};

const detailTitleStyle: CSSProperties = {
  margin: "0 0 10px",
  color: "#1f2937",
  fontSize: "16px",
  lineHeight: 1.3,
};

const detailValueStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "13px",
  fontVariantNumeric: "tabular-nums",
  fontWeight: 800,
  lineHeight: 1.35,
  margin: 0,
};

const disclaimerStyle: CSSProperties = {
  margin: "10px 0 0",
  color: "#334155",
  fontSize: "13px",
  fontWeight: 750,
  lineHeight: 1.45,
};

const interactiveMarkerStyle: CSSProperties = {
  cursor: "pointer",
  outline: "none",
};

const layoutStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))",
  gap: "16px",
  alignItems: "stretch",
};

const legendGridStyle: CSSProperties = {
  display: "grid",
  gap: "8px",
};

const legendPanelStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const legendSwatchStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.35,
};

const legendTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "14px",
  lineHeight: 1.3,
};

const markerListStyle: CSSProperties = {
  display: "grid",
  gap: "8px",
};

const markerRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "9px",
  border: "1px solid",
  borderRadius: "8px",
  color: "#475569",
  cursor: "pointer",
  font: "inherit",
  fontSize: "13px",
  lineHeight: 1.35,
  minHeight: "44px",
  padding: "9px 10px",
  textAlign: "left",
};

const metadataGridStyle: CSSProperties = {
  display: "grid",
  gap: "8px",
  margin: 0,
};

const metadataPanelStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  padding: "12px",
};

const metadataTermStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "12px",
  fontWeight: 750,
  lineHeight: 1.35,
  marginBottom: "2px",
};

const metadataValueStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "13px",
  lineHeight: 1.4,
  margin: 0,
};

const noteStyle: CSSProperties = {
  margin: 0,
  color: "#64748b",
  fontSize: "13px",
  lineHeight: 1.45,
};

const panelHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "14px",
};

const panelStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  background: "#ffffff",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "16px",
  marginBottom: "18px",
};

const panelTitleStyle: CSSProperties = {
  margin: "0 0 4px",
  color: "#1f2937",
  fontSize: "16px",
  lineHeight: 1.3,
};

const sidePanelStyle: CSSProperties = {
  display: "grid",
  gap: "12px",
  alignContent: "start",
};

const svgStyle: CSSProperties = {
  display: "block",
  width: "100%",
  minWidth: "420px",
  maxWidth: "560px",
  height: "auto",
  margin: "0 auto",
};

const visualFrameStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  minWidth: 0,
  overflowX: "auto",
  padding: "12px",
};
