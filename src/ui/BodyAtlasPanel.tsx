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
  "Plasma / central circulation": "#dc2626",
  Gut: "#0f766e",
  Kidney: "#0284c7",
  Liver: "#ca8a04",
};

function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "Not available";
  }

  return value < 0.01 && value > 0 ? value.toExponential(2) : value.toFixed(2);
}

function opacityFor(region: BodyAtlasRegion, active: boolean): number {
  return Math.min(1, 0.22 + region.intensity * 0.7 + (active ? 0.14 : 0));
}

function scaleFor(region: BodyAtlasRegion, maxDelta: number): number {
  return 1 + region.intensity * maxDelta;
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

  function getRegion(label: BodyAtlasCompartmentName): BodyAtlasRegion {
    return getBodyAtlasRegionByLabel(atlas.regions, label);
  }

  function isActive(label: BodyAtlasCompartmentName): boolean {
    return label === activeLabel;
  }

  function handleKeyDown(
    event: KeyboardEvent<SVGGElement>,
    label: BodyAtlasCompartmentName,
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelectedLabel(label);
    }
  }

  function regionInteraction(label: BodyAtlasCompartmentName) {
    return {
      "aria-label": getBodyAtlasRegionDetail(atlas.regions, label).ariaLabel,
      onBlur: () => setHoveredLabel(null),
      onClick: () => setSelectedLabel(label),
      onFocus: () => setHoveredLabel(label),
      onKeyDown: (event: KeyboardEvent<SVGGElement>) => handleKeyDown(event, label),
      onMouseEnter: () => setHoveredLabel(label),
      onMouseLeave: () => setHoveredLabel(null),
      role: "button",
      tabIndex: 0,
    };
  }

  const brain = getRegion("Brain");
  const circulation = getRegion("Plasma / central circulation");
  const liver = getRegion("Liver");
  const kidney = getRegion("Kidney");
  const gut = getRegion("Gut");

  return (
    <section
      aria-labelledby="body-atlas-title"
      style={{
        border: "1px solid #d8dee6",
        borderRadius: "8px",
        background: "#ffffff",
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
        padding: "16px",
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
            id="body-atlas-title"
            style={{ margin: "0 0 4px", fontSize: "16px", lineHeight: 1.3 }}
          >
            2D Synthetic Body Atlas
          </h3>
          <p style={noteStyle}>
            Simplified compartment model for {compoundName} at{" "}
            {formatNumber(renderedTimeH)} hours.
          </p>
        </div>
        <p style={{ ...noteStyle, maxWidth: "430px" }}>
          Educational schematic only. Not anatomical, not diagnostic, and not
          clinically validated.
        </p>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          gap: "16px",
          alignItems: "stretch",
        }}
      >
        <div style={atlasCanvasStyle}>
          <svg
            aria-label={`${compoundName} simplified 2D body atlas at ${formatNumber(
              renderedTimeH,
            )} hours`}
            role="img"
            style={{
              display: "block",
              width: "100%",
              minWidth: "250px",
              maxWidth: "440px",
              height: "auto",
              margin: "0 auto",
            }}
            viewBox="0 0 300 430"
          >
            <defs>
              <filter id="atlas-region-glow" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow
                  dx="0"
                  dy="0"
                  floodColor="#2563eb"
                  floodOpacity="0.28"
                  stdDeviation="4"
                />
              </filter>
            </defs>
            <rect fill="#ffffff" height="430" rx="10" width="300" x="0" y="0" />
            <path
              d="M112 100 C100 143 88 176 82 226 C75 286 90 343 112 382 L188 382 C210 343 225 286 218 226 C212 176 200 143 188 100 Z"
              fill="#f8fafc"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            <circle
              cx="150"
              cy="60"
              fill="#f8fafc"
              r="34"
              stroke="#cbd5e1"
              strokeWidth="2"
            />
            <path
              d="M108 130 C77 149 59 183 50 224"
              fill="none"
              stroke="#d8dee6"
              strokeLinecap="round"
              strokeWidth="14"
            />
            <path
              d="M192 130 C223 149 241 183 250 224"
              fill="none"
              stroke="#d8dee6"
              strokeLinecap="round"
              strokeWidth="14"
            />
            <path
              d="M126 380 C120 398 113 413 104 422"
              fill="none"
              stroke="#d8dee6"
              strokeLinecap="round"
              strokeWidth="16"
            />
            <path
              d="M174 380 C180 398 187 413 196 422"
              fill="none"
              stroke="#d8dee6"
              strokeLinecap="round"
              strokeWidth="16"
            />

            <g
              {...regionInteraction("Brain")}
              filter={isActive("Brain") ? "url(#atlas-region-glow)" : undefined}
              style={interactiveRegionStyle}
            >
              <circle
                cx="150"
                cy="60"
                fill={REGION_COLORS.Brain}
                opacity={opacityFor(brain, isActive("Brain"))}
                r={16 * scaleFor(brain, 0.3)}
                stroke={REGION_COLORS.Brain}
                strokeWidth={isActive("Brain") ? 4 : 2}
              />
              <circle cx="150" cy="60" fill="transparent" r="28" />
            </g>
            <text {...labelTextProps} x="150" y="25">
              Brain
            </text>

            <g
              {...regionInteraction("Plasma / central circulation")}
              filter={
                isActive("Plasma / central circulation")
                  ? "url(#atlas-region-glow)"
                  : undefined
              }
              style={interactiveRegionStyle}
            >
              <path
                d="M150 106 L150 333"
                fill="none"
                opacity={opacityFor(
                  circulation,
                  isActive("Plasma / central circulation"),
                )}
                stroke={REGION_COLORS["Plasma / central circulation"]}
                strokeLinecap="round"
                strokeWidth={8 + circulation.intensity * 10}
              />
              <circle
                cx="150"
                cy="178"
                fill={REGION_COLORS["Plasma / central circulation"]}
                opacity={opacityFor(
                  circulation,
                  isActive("Plasma / central circulation"),
                )}
                r={15 * scaleFor(circulation, 0.45)}
                stroke={REGION_COLORS["Plasma / central circulation"]}
                strokeWidth={isActive("Plasma / central circulation") ? 4 : 2}
              />
              <rect fill="transparent" height="240" width="50" x="125" y="100" />
            </g>
            <text {...labelTextProps} x="150" y="112">
              Plasma / central circulation
            </text>

            <g
              {...regionInteraction("Liver")}
              filter={isActive("Liver") ? "url(#atlas-region-glow)" : undefined}
              style={interactiveRegionStyle}
            >
              <ellipse
                cx="126"
                cy="202"
                fill={REGION_COLORS.Liver}
                opacity={opacityFor(liver, isActive("Liver"))}
                rx={31 * scaleFor(liver, 0.24)}
                ry={19 * scaleFor(liver, 0.24)}
                stroke={REGION_COLORS.Liver}
                strokeWidth={isActive("Liver") ? 4 : 2}
              />
              <ellipse cx="126" cy="202" fill="transparent" rx="44" ry="30" />
            </g>
            <text {...labelTextProps} x="94" y="193">
              Liver
            </text>

            <g
              {...regionInteraction("Gut")}
              filter={isActive("Gut") ? "url(#atlas-region-glow)" : undefined}
              style={interactiveRegionStyle}
            >
              <ellipse
                cx="150"
                cy="251"
                fill={REGION_COLORS.Gut}
                opacity={opacityFor(gut, isActive("Gut"))}
                rx={25 * scaleFor(gut, 0.3)}
                ry={38 * scaleFor(gut, 0.22)}
                stroke={REGION_COLORS.Gut}
                strokeWidth={isActive("Gut") ? 4 : 2}
              />
              <ellipse cx="150" cy="251" fill="transparent" rx="42" ry="54" />
            </g>
            <text {...labelTextProps} x="150" y="307">
              Gut
            </text>

            <g
              {...regionInteraction("Kidney")}
              filter={isActive("Kidney") ? "url(#atlas-region-glow)" : undefined}
              style={interactiveRegionStyle}
            >
              <ellipse
                cx="105"
                cy="252"
                fill={REGION_COLORS.Kidney}
                opacity={opacityFor(kidney, isActive("Kidney"))}
                rx={12 * scaleFor(kidney, 0.36)}
                ry={21 * scaleFor(kidney, 0.3)}
                stroke={REGION_COLORS.Kidney}
                strokeWidth={isActive("Kidney") ? 4 : 2}
              />
              <ellipse
                cx="195"
                cy="252"
                fill={REGION_COLORS.Kidney}
                opacity={opacityFor(kidney, isActive("Kidney"))}
                rx={12 * scaleFor(kidney, 0.36)}
                ry={21 * scaleFor(kidney, 0.3)}
                stroke={REGION_COLORS.Kidney}
                strokeWidth={isActive("Kidney") ? 4 : 2}
              />
              <rect fill="transparent" height="70" width="130" x="85" y="218" />
            </g>
            <text {...labelTextProps} x="225" y="257">
              Kidney
            </text>
          </svg>
          <p style={{ ...noteStyle, marginTop: "10px", textAlign: "center" }}>
            Click, hover, or focus a compartment to inspect the simplified model role.
          </p>
        </div>

        <div style={{ display: "grid", gap: "12px", alignContent: "start" }}>
          <section aria-live="polite" style={detailPanelStyle}>
            <h4 style={{ margin: "0 0 8px", fontSize: "15px", lineHeight: 1.3 }}>
              {activeDetail.label}
            </h4>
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
            <p style={{ ...noteStyle, marginTop: "10px" }}>
              {activeDetail.modelDescription}
            </p>
            <p style={{ ...noteStyle, marginTop: "8px", fontWeight: 750 }}>
              {activeDetail.caution}
            </p>
          </section>

          <section aria-label="Exposure legend" style={legendPanelStyle}>
            <h4 style={legendTitleStyle}>Exposure Legend</h4>
            <div style={exposureLegendStyle}>
              <LegendSwatch label="low simulated exposure" opacity={0.28} size={14} />
              <LegendSwatch label="moderate simulated exposure" opacity={0.58} size={20} />
              <LegendSwatch label="high simulated exposure" opacity={0.94} size={28} />
            </div>
            <p style={{ ...noteStyle, marginTop: "10px" }}>
              Brighter and larger areas indicate higher simulated exposure at the
              selected time.
            </p>
          </section>

          <div style={{ display: "grid", gap: "8px" }}>
            {orderedRegions.map((region) => {
              const detail = getBodyAtlasRegionDetail(atlas.regions, region.label);
              const selected = region.label === selectedLabel;

              return (
                <button
                  key={region.label}
                  aria-label={`Select ${detail.ariaLabel}`}
                  onBlur={() => setHoveredLabel(null)}
                  onClick={() => setSelectedLabel(region.label)}
                  onFocus={() => setHoveredLabel(region.label)}
                  onMouseEnter={() => setHoveredLabel(region.label)}
                  onMouseLeave={() => setHoveredLabel(null)}
                  style={{
                    ...legendRowStyle,
                    borderColor: selected ? "#93c5fd" : "#e5eaf0",
                    boxShadow: selected ? "inset 3px 0 0 #2563eb" : "none",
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
                      opacity: opacityFor(region, region.label === activeLabel),
                    }}
                  />
                  <span style={{ flex: "1 1 120px", textAlign: "left" }}>
                    {region.label}
                  </span>
                  <span style={{ color: "#334155", fontVariantNumeric: "tabular-nums" }}>
                    {formatNumber(region.amountMg)} mg
                  </span>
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

const atlasCanvasStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  minWidth: 0,
  overflowX: "auto",
  padding: "12px",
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
  padding: "12px",
};

const detailTermStyle: CSSProperties = {
  color: "#475569",
  fontSize: "12px",
  lineHeight: 1.35,
  marginBottom: "3px",
};

const detailValueStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "13px",
  fontVariantNumeric: "tabular-nums",
  fontWeight: 800,
  lineHeight: 1.35,
  margin: 0,
};

const exposureLegendStyle: CSSProperties = {
  display: "grid",
  gap: "8px",
};

const interactiveRegionStyle: CSSProperties = {
  cursor: "pointer",
  outline: "none",
};

const labelTextProps = {
  fill: "#334155",
  fontSize: "11",
  fontWeight: "700",
  textAnchor: "middle" as const,
};

const legendPanelStyle: CSSProperties = {
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  padding: "12px",
};

const legendRowStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  border: "1px solid",
  borderRadius: "8px",
  background: "#ffffff",
  color: "#475569",
  cursor: "pointer",
  font: "inherit",
  fontSize: "13px",
  lineHeight: 1.35,
  minHeight: "42px",
  padding: "8px 10px",
  textAlign: "left",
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

const noteStyle: CSSProperties = {
  margin: 0,
  color: "#64748b",
  fontSize: "13px",
  lineHeight: 1.45,
};
