import { useState, type CSSProperties, type KeyboardEvent } from "react";
import type { ConcentrationTimeCurve } from "../core/pbpkTypes";
import {
  BODY_ATLAS_COMPARTMENT_ORDER,
  getBodyAtlasModel,
  getBodyAtlasRegionByLabel,
  getBodyAtlasRegionDetail,
  type BodyAtlasCompartmentName,
  type BodyAtlasRegion,
} from "./bodyAtlasModel";

export interface BodyAtlasPanelProps {
  compoundName: string;
  curve: ConcentrationTimeCurve | null;
  selectedTimeH: number;
}

const REGION_COLORS: Record<BodyAtlasCompartmentName, string> = {
  Brain: "#7c3aed",
  "Plasma / central circulation": "#2563eb",
  Gut: "#0f766e",
  Kidney: "#0284c7",
  Liver: "#ca8a04",
};

const NODE_LAYOUT: Record<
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
    labelY: 52,
    x: 260,
    y: 82,
  },
  "Plasma / central circulation": {
    anchor: "start",
    labelLines: ["Plasma / central", "circulation"],
    labelX: 284,
    labelY: 178,
    x: 260,
    y: 218,
  },
  Gut: {
    anchor: "middle",
    labelLines: ["Gut"],
    labelX: 260,
    labelY: 376,
    x: 260,
    y: 338,
  },
  Kidney: {
    anchor: "start",
    labelLines: ["Kidney"],
    labelX: 370,
    labelY: 282,
    x: 360,
    y: 254,
  },
  Liver: {
    anchor: "end",
    labelLines: ["Liver"],
    labelX: 152,
    labelY: 247,
    x: 160,
    y: 220,
  },
};

const SCHEMATIC_DISCLAIMER = "Schematic compartment view only; not anatomical.";

function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "Not available";
  }

  return value < 0.01 && value > 0 ? value.toExponential(2) : value.toFixed(2);
}

function nodeOpacity(region: BodyAtlasRegion, active: boolean): number {
  return Math.min(0.96, 0.34 + region.intensity * 0.48 + (active ? 0.14 : 0));
}

function nodeRadius(region: BodyAtlasRegion): number {
  return 17 + region.intensity * 17;
}

function glowRadius(region: BodyAtlasRegion): number {
  return nodeRadius(region) + 8 + region.intensity * 10;
}

function lineWidth(region: BodyAtlasRegion): number {
  return 2.5 + region.intensity * 3.5;
}

export function getNextSelectedAtlasCompartment(
  currentLabel: BodyAtlasCompartmentName,
  requestedLabel: BodyAtlasCompartmentName,
): BodyAtlasCompartmentName {
  return requestedLabel ?? currentLabel;
}

export function BodyAtlasPanel({
  compoundName,
  curve,
  selectedTimeH,
}: BodyAtlasPanelProps) {
  const atlas = getBodyAtlasModel(curve, selectedTimeH);
  const [selectedLabel, setSelectedLabel] =
    useState<BodyAtlasCompartmentName>("Plasma / central circulation");
  const [hoveredLabel, setHoveredLabel] = useState<BodyAtlasCompartmentName | null>(
    null,
  );
  const activeLabel = hoveredLabel ?? selectedLabel;
  const renderedTimeH = atlas.selectedTimeH ?? selectedTimeH;
  const orderedRegions = BODY_ATLAS_COMPARTMENT_ORDER.map((label) =>
    getBodyAtlasRegionByLabel(atlas.regions, label),
  );
  const activeDetail = getBodyAtlasRegionDetail(atlas.regions, activeLabel);

  function isActive(label: BodyAtlasCompartmentName): boolean {
    return label === activeLabel;
  }

  function selectRegion(label: BodyAtlasCompartmentName) {
    setSelectedLabel((currentLabel) =>
      getNextSelectedAtlasCompartment(currentLabel, label),
    );
  }

  function handleKeyDown(
    event: KeyboardEvent<SVGGElement>,
    label: BodyAtlasCompartmentName,
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectRegion(label);
    }
  }

  function regionInteraction(label: BodyAtlasCompartmentName) {
    return {
      "aria-label": `Select ${getBodyAtlasRegionDetail(atlas.regions, label).ariaLabel}`,
      "data-atlas-compartment": label,
      onBlur: () => setHoveredLabel(null),
      onClick: () => selectRegion(label),
      onFocus: () => setHoveredLabel(label),
      onKeyDown: (event: KeyboardEvent<SVGGElement>) => handleKeyDown(event, label),
      onMouseEnter: () => setHoveredLabel(label),
      onMouseLeave: () => setHoveredLabel(null),
      role: "button",
      tabIndex: 0,
    };
  }

  return (
    <section aria-labelledby="body-atlas-title" style={panelStyle}>
      <div style={panelHeaderStyle}>
        <div>
          <h3 id="body-atlas-title" style={panelTitleStyle}>
            2D Synthetic Body Atlas
          </h3>
          <p style={noteStyle}>
            Professional PBPK-style compartment schematic for {compoundName} at{" "}
            {formatNumber(renderedTimeH)} hours.
          </p>
        </div>
        <p style={{ ...noteStyle, maxWidth: "430px" }}>
          Educational schematic only. Not anatomical, not diagnostic, and not
          clinically validated.
        </p>
      </div>

      <div style={layoutStyle}>
        <div style={atlasCanvasStyle}>
          <svg
            aria-label={`${compoundName} abstract PBPK compartment schematic at ${formatNumber(
              renderedTimeH,
            )} hours`}
            data-atlas-schematic="professional-light"
            role="img"
            style={svgStyle}
            viewBox="0 0 520 420"
          >
            <defs>
              <filter id="atlas-node-glow" x="-45%" y="-45%" width="190%" height="190%">
                <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="8" />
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
            <path
              d="M260 42 C330 52 378 116 378 206 C378 310 326 373 260 384 C194 373 142 310 142 206 C142 116 190 52 260 42 Z"
              fill="#f8fafc"
              stroke="#d8dee6"
              strokeDasharray="5 6"
              strokeWidth="2"
            />
            <line
              stroke="#bfdbfe"
              strokeLinecap="round"
              strokeWidth="5"
              x1="260"
              x2="260"
              y1="104"
              y2="320"
            />
            <line
              stroke="#dbeafe"
              strokeLinecap="round"
              strokeWidth="2"
              x1="172"
              x2="244"
              y1="220"
              y2="220"
            />
            <line
              stroke="#dbeafe"
              strokeLinecap="round"
              strokeWidth="2"
              x1="276"
              x2="348"
              y1="254"
              y2="254"
            />

            {orderedRegions.map((region) => {
              const layout = NODE_LAYOUT[region.label];
              const active = isActive(region.label);
              const color = REGION_COLORS[region.label];
              const radius = nodeRadius(region);
              const glow = glowRadius(region);

              return (
                <g
                  key={region.label}
                  {...regionInteraction(region.label)}
                  style={interactiveRegionStyle}
                >
                  <circle
                    aria-hidden="true"
                    cx={layout.x}
                    cy={layout.y}
                    fill={color}
                    filter={active ? "url(#atlas-node-glow)" : undefined}
                    opacity={0.1 + region.intensity * 0.18}
                    r={glow}
                  />
                  {region.label === "Plasma / central circulation" ? (
                    <line
                      aria-hidden="true"
                      opacity={nodeOpacity(region, active)}
                      stroke={color}
                      strokeLinecap="round"
                      strokeWidth={lineWidth(region) + (active ? 2 : 0)}
                      x1={layout.x}
                      x2={layout.x}
                      y1="112"
                      y2="316"
                    />
                  ) : null}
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
                    fill={color}
                    opacity={nodeOpacity(region, active)}
                    r={radius}
                    stroke={active ? "#2563eb" : "#ffffff"}
                    strokeWidth={active ? 4 : 2}
                  />
                  <circle
                    cx={layout.x}
                    cy={layout.y}
                    fill="transparent"
                    r={Math.max(30, radius + 10)}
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
                  <text
                    fill="#64748b"
                    fontSize="11"
                    fontWeight="700"
                    textAnchor={layout.anchor}
                    x={layout.labelX}
                    y={layout.labelY + layout.labelLines.length * 15 + 2}
                  >
                    {formatNumber(region.amountMg)} mg
                  </text>
                </g>
              );
            })}
          </svg>
          <p style={{ ...noteStyle, marginTop: "10px", textAlign: "center" }}>
            Abstract compartment viewer. Node size and brightness follow the
            selected-time simulated exposure.
          </p>
        </div>

        <div style={sidePanelStyle}>
          <section aria-live="polite" style={detailPanelStyle}>
            <span style={detailEyebrowStyle}>Selected compartment</span>
            <h4 style={detailTitleStyle}>{activeDetail.label}</h4>
            <dl style={detailGridStyle}>
              <div>
                <dt style={detailTermStyle}>Selected-time amount</dt>
                <dd style={detailValueStyle}>{activeDetail.amountLabel}</dd>
              </div>
              <div>
                <dt style={detailTermStyle}>Selected-time concentration</dt>
                <dd style={detailValueStyle}>{activeDetail.concentrationLabel}</dd>
              </div>
              <div>
                <dt style={detailTermStyle}>Exposure level</dt>
                <dd style={detailValueStyle}>{activeDetail.exposureBand}</dd>
              </div>
            </dl>
            <p style={{ ...noteStyle, marginTop: "12px" }}>
              {activeDetail.modelDescription}
            </p>
            <p style={disclaimerStyle}>{SCHEMATIC_DISCLAIMER}</p>
          </section>

          <section aria-label="Exposure legend" style={legendPanelStyle}>
            <h4 style={legendTitleStyle}>Exposure Legend</h4>
            <div style={exposureLegendStyle}>
              <LegendSwatch label="low simulated exposure" opacity={0.28} size={14} />
              <LegendSwatch label="moderate simulated exposure" opacity={0.58} size={20} />
              <LegendSwatch label="high simulated exposure" opacity={0.94} size={28} />
            </div>
            <p style={{ ...noteStyle, marginTop: "10px" }}>
              Brighter and larger nodes indicate higher simulated exposure at the
              selected time.
            </p>
          </section>

          <div aria-label="Compartment list" style={listStyle}>
            {orderedRegions.map((region) => {
              const detail = getBodyAtlasRegionDetail(atlas.regions, region.label);
              const selected = region.label === selectedLabel;

              return (
                <button
                  key={region.label}
                  aria-label={`Select ${detail.ariaLabel}`}
                  onBlur={() => setHoveredLabel(null)}
                  onClick={() => selectRegion(region.label)}
                  onFocus={() => setHoveredLabel(region.label)}
                  onMouseEnter={() => setHoveredLabel(region.label)}
                  onMouseLeave={() => setHoveredLabel(null)}
                  style={{
                    ...compartmentRowStyle,
                    borderColor: selected ? "#2563eb" : "#e5eaf0",
                    background: selected ? "#eff6ff" : "#ffffff",
                    boxShadow: selected ? "inset 4px 0 0 #2563eb" : "none",
                  }}
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: `${16 + region.intensity * 18}px`,
                      height: `${16 + region.intensity * 18}px`,
                      border: `1px solid ${REGION_COLORS[region.label]}`,
                      borderRadius: "999px",
                      background: REGION_COLORS[region.label],
                      opacity: nodeOpacity(region, region.label === activeLabel),
                    }}
                  />
                  <span style={{ flex: "1 1 135px", textAlign: "left" }}>
                    {region.label}
                  </span>
                  <span style={amountStyle}>{formatNumber(region.amountMg)} mg</span>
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

const amountStyle: CSSProperties = {
  color: "#334155",
  fontVariantNumeric: "tabular-nums",
  fontWeight: 800,
};

const atlasCanvasStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#ffffff",
  minWidth: 0,
  overflowX: "auto",
  padding: "12px",
};

const compartmentRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "9px",
  border: "1px solid",
  borderRadius: "8px",
  color: "#334155",
  cursor: "pointer",
  font: "inherit",
  fontSize: "13px",
  lineHeight: 1.35,
  minHeight: "44px",
  padding: "9px 10px",
  textAlign: "left",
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
  color: "#1e3a8a",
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

const exposureLegendStyle: CSSProperties = {
  display: "grid",
  gap: "8px",
};

const interactiveRegionStyle: CSSProperties = {
  cursor: "pointer",
  outline: "none",
};

const layoutStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))",
  gap: "16px",
  alignItems: "stretch",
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

const listStyle: CSSProperties = {
  display: "grid",
  gap: "8px",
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
