import {
  useEffect,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { auroraTokens } from "./common/VisualTokens";
import {
  getDefaultVimanaParticleAnimationOptions,
  getVimanaParticleAnimationClassName,
  getVimanaParticleFailureMarkerClassName,
  getVimanaParticleLayerAnimationClassName,
  shouldShowVimanaParticleFailureMarker,
  vimanaParticleFailureMarkers,
  type VimanaParticleAnimationOptions,
  type VimanaParticleFailureMarker,
} from "./vimanaParticleAnimationModel";
import {
  getDefaultVimanaParticle3dLayerId,
  getDefaultVimanaParticleLayerVisibility,
  getVimanaParticle3dLayerById,
  getVimanaParticle3dModel,
  type VimanaParticle3dLayer,
  type VimanaParticle3dLayerId,
  type VimanaParticleLayerVisibility,
} from "./vimanaParticle3dModel";
import { MODEL_ASSET_EXTERNAL_LOADING_DISABLED_NOTE } from "./models/modelAssetRegistryModel";

export function VimanaParticle3dPrototypePanel({
  animationOptions,
  initialSelectedLayerId,
  onSelectedLayerIdChange,
  selectedLayerId,
}: {
  animationOptions?: VimanaParticleAnimationOptions;
  initialSelectedLayerId?: VimanaParticle3dLayerId;
  onSelectedLayerIdChange?: (id: VimanaParticle3dLayerId) => void;
  selectedLayerId?: VimanaParticle3dLayerId;
}) {
  const model = getVimanaParticle3dModel();
  const [internalSelectedLayerId, setInternalSelectedLayerId] = useState<VimanaParticle3dLayerId>(
    () => initialSelectedLayerId ?? getDefaultVimanaParticle3dLayerId(),
  );
  const [autoRotate, setAutoRotate] = useState(false);
  const [viewAngle, setViewAngle] = useState(12);
  const [visibility, setVisibility] = useState<VimanaParticleLayerVisibility>(() =>
    getDefaultVimanaParticleLayerVisibility(),
  );
  const currentSelectedLayerId = selectedLayerId ?? internalSelectedLayerId;
  const selectedLayer = getVimanaParticle3dLayerById(currentSelectedLayerId);
  const currentAnimationOptions: VimanaParticleAnimationOptions = {
    ...(animationOptions ??
      getDefaultVimanaParticleAnimationOptions(currentSelectedLayerId)),
    selectedLayerId: currentSelectedLayerId,
  };

  function updateSelectedLayer(id: VimanaParticle3dLayerId) {
    setInternalSelectedLayerId(id);
    onSelectedLayerIdChange?.(id);
  }

  useEffect(() => {
    if (!autoRotate) {
      return;
    }

    const intervalId = setInterval(() => {
      setViewAngle((current) => (current + 3) % 360);
    }, 120);

    return () => clearInterval(intervalId);
  }, [autoRotate]);

  function selectFromKeyboard(
    event: KeyboardEvent<SVGGElement>,
    id: VimanaParticle3dLayerId,
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      updateSelectedLayer(id);
    }
  }

  function toggleVisibility(key: keyof VimanaParticleLayerVisibility) {
    setVisibility((current) => ({
      ...current,
      [key]: !current[key],
    }));
  }

  return (
    <section aria-labelledby="vimana-particle-3d-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2 id="vimana-particle-3d-title" style={sectionTitleStyle}>
            {model.title}
          </h2>
          <p style={bodyTextStyle}>
            Procedural pseudo-3D planning view for the theoretical
            BPMO-PEtG-ELH candidate. The visualization uses only local SVG/CSS
            geometry and does not import external model assets.
          </p>
        </div>
        <span style={statusBadgeStyle}>procedural fallback</span>
      </div>

      <section style={warningStyle}>
        <h3 style={subheadingStyle}>3D Planning Schematic Warning</h3>
        <p style={bodyTextStyle}>{model.warning}</p>
      </section>

      <div style={controlGridStyle}>
        <section aria-label="3D particle view controls" style={controlCardStyle}>
          <h3 style={subheadingStyle}>View Controls</h3>
          <div style={buttonWrapStyle}>
            <button
              aria-label={autoRotate ? "Pause rotation" : "Rotate view"}
              onClick={() => setAutoRotate((current) => !current)}
              style={controlButtonStyle}
              type="button"
            >
              {autoRotate ? "Pause rotation" : "Rotate view"}
            </button>
            <button
              aria-label="Reset particle camera view"
              onClick={() => {
                setAutoRotate(false);
                setViewAngle(12);
              }}
              style={controlButtonStyle}
              type="button"
            >
              Reset camera/view
            </button>
          </div>
          <p style={{ ...smallTextStyle, marginTop: "8px" }}>
            Current view angle: {Math.round(viewAngle)} degrees. Rotation is a
            display-only aid and does not alter validation state.
          </p>
        </section>

        <section aria-label="Layer visibility" style={controlCardStyle}>
          <h3 style={subheadingStyle}>Layer Visibility</h3>
          <div style={visibilityGridStyle}>
            <VisibilityToggle
              checked={visibility.hull}
              label="Hull"
              onChange={() => toggleVisibility("hull")}
            />
            <VisibilityToggle
              checked={visibility.gate}
              label="Gate"
              onChange={() => toggleVisibility("gate")}
            />
            <VisibilityToggle
              checked={visibility.payload}
              label="Payload"
              onChange={() => toggleVisibility("payload")}
            />
            <VisibilityToggle
              checked={visibility.failureMarkers}
              label="Failure markers"
              onChange={() => toggleVisibility("failureMarkers")}
            />
          </div>
        </section>
      </div>

      <div style={layoutStyle}>
        <div style={visualColumnStyle}>
          <div
            aria-label="3D Vimana particle layer selector"
            role="group"
            style={selectorGridStyle}
          >
            {model.layers.map((layer) => {
                  const selected = layer.id === currentSelectedLayerId;

              return (
                <button
                  key={layer.id}
                  aria-pressed={selected}
                  onClick={() => updateSelectedLayer(layer.id)}
                  style={{
                    ...selectorButtonStyle,
                    borderColor: selected ? auroraTokens.clinicalBlue : "#d8dee6",
                    background: selected ? auroraTokens.selectedBlue : "#ffffff",
                    boxShadow: selected
                      ? `inset 4px 0 0 ${auroraTokens.clinicalBlue}`
                      : "none",
                  }}
                  type="button"
                >
                  {layer.label}
                </button>
              );
            })}
          </div>

          <div style={sceneShellStyle}>
            <svg
              aria-labelledby="vimana-particle-3d-svg-title"
              className={getVimanaParticleAnimationClassName(currentAnimationOptions)}
              data-model-source={model.metadata.modelSource}
              data-requires-external-model-asset={String(
                model.metadata.requiresExternalModelAsset,
              )}
              role="img"
              style={sceneStyle}
              viewBox="0 0 760 500"
            >
              <title id="vimana-particle-3d-svg-title">
                Procedural 3D Vimana particle prototype with BPMO core, payload,
                PEtG gate, ELH hull, degradation products, and Fluxus ledger
              </title>
              <defs>
                <filter id="vimana-3d-glow" x="-45%" y="-45%" width="190%" height="190%">
                  <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="8" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <radialGradient id="vimana-hull-3d" cx="40%" cy="30%" r="72%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.86" />
                  <stop offset="55%" stopColor="#dbeafe" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#93c5fd" stopOpacity="0.2" />
                </radialGradient>
                <radialGradient id="vimana-gate-3d" cx="38%" cy="28%" r="72%">
                  <stop offset="0%" stopColor="#fff7cc" stopOpacity="0.86" />
                  <stop offset="100%" stopColor="#d6b25e" stopOpacity="0.42" />
                </radialGradient>
                <radialGradient id="vimana-core-3d" cx="42%" cy="30%" r="66%">
                  <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.98" />
                  <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.76" />
                </radialGradient>
              </defs>

              <rect
                fill="#ffffff"
                height="472"
                rx="18"
                stroke="#dbe4ef"
                width="732"
                x="14"
                y="14"
              />
              <line
                stroke="#d6b25e"
                strokeLinecap="round"
                strokeWidth="3"
                x1="46"
                x2="714"
                y1="58"
                y2="58"
              />
              <text fill="#334155" fontSize="15" fontWeight="850" x="46" y="42">
                Procedural layered particle fallback
              </text>

              <g
                style={{
                  transformBox: "fill-box",
                  transformOrigin: "330px 250px",
                }}
                transform={`rotate(${viewAngle}, 330, 250)`}
              >
                {visibility.hull ? (
                  <SelectableShell
                    fill="url(#vimana-hull-3d)"
                    id="elh-hull"
                    label="ELH hull"
                    layerAnimationClassName={getVimanaParticleLayerAnimationClassName(
                      "elh-hull",
                      currentAnimationOptions,
                    )}
                    onKeyDown={selectFromKeyboard}
                    onSelect={updateSelectedLayer}
                    rx={164}
                    ry={116}
                    selected={currentSelectedLayerId === "elh-hull"}
                    stroke="#2563eb"
                  />
                ) : null}
                {visibility.gate ? (
                  <SelectableShell
                    fill="url(#vimana-gate-3d)"
                    id="petg-gate"
                    label="PEtG gate"
                    layerAnimationClassName={getVimanaParticleLayerAnimationClassName(
                      "petg-gate",
                      currentAnimationOptions,
                    )}
                    onKeyDown={selectFromKeyboard}
                    onSelect={updateSelectedLayer}
                    rx={124}
                    ry={86}
                    selected={currentSelectedLayerId === "petg-gate"}
                    stroke="#d6b25e"
                  />
                ) : null}
                <SelectableShell
                  fill="url(#vimana-core-3d)"
                  id="bpmo-core"
                  label="BPMO core"
                  layerAnimationClassName={getVimanaParticleLayerAnimationClassName(
                    "bpmo-core",
                    currentAnimationOptions,
                  )}
                  onKeyDown={selectFromKeyboard}
                  onSelect={updateSelectedLayer}
                  rx={78}
                  ry={54}
                  selected={currentSelectedLayerId === "bpmo-core"}
                  stroke="#0284c7"
                />

                {visibility.payload ? (
                  <g
                    aria-label="Select Payload"
                    onClick={() => updateSelectedLayer("payload")}
                    onKeyDown={(event) => selectFromKeyboard(event, "payload")}
                    role="button"
                    tabIndex={0}
                    style={{ cursor: "pointer" }}
                  >
                    <ellipse
                      className={getVimanaParticleLayerAnimationClassName(
                        "payload",
                        currentAnimationOptions,
                      )}
                      cx="330"
                      cy="250"
                      fill="#fecaca"
                      fillOpacity={currentSelectedLayerId === "payload" ? 0.24 : 0.01}
                      rx="70"
                      ry="45"
                      stroke={
                        currentSelectedLayerId === "payload"
                          ? auroraTokens.clinicalBlue
                          : "transparent"
                      }
                      strokeWidth={currentSelectedLayerId === "payload" ? 4 : 1}
                    />
                    {PAYLOAD_NODE_POSITIONS.map((node) => (
                      <circle
                        className={getVimanaParticleLayerAnimationClassName(
                          "payload",
                          currentAnimationOptions,
                        )}
                        key={`${node.cx}-${node.cy}`}
                        cx={node.cx}
                        cy={node.cy}
                        fill="#fb7185"
                        filter="url(#vimana-3d-glow)"
                        opacity="0.86"
                        r={currentSelectedLayerId === "payload" ? 12 : 9}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                    ))}
                  </g>
                ) : null}
              </g>

              {visibility.failureMarkers ? (
                <g aria-label="Failure marker overlay">
                  <SelectableMarkerNode
                    fill="#bbf7d0"
                    id="degradation-products"
                    label="Degradation products"
                    layerAnimationClassName={getVimanaParticleLayerAnimationClassName(
                      "degradation-products",
                      currentAnimationOptions,
                    )}
                    onKeyDown={selectFromKeyboard}
                    onSelect={updateSelectedLayer}
                    selected={currentSelectedLayerId === "degradation-products"}
                    subtitle="terminal outputs"
                    x={545}
                    y={106}
                  />
                  <SelectableMarkerNode
                    fill="#e2e8f0"
                    id="clearance-retention-ledger"
                    label="Fluxus ledger"
                    layerAnimationClassName={getVimanaParticleLayerAnimationClassName(
                      "clearance-retention-ledger",
                      currentAnimationOptions,
                    )}
                    onKeyDown={selectFromKeyboard}
                    onSelect={updateSelectedLayer}
                    selected={currentSelectedLayerId === "clearance-retention-ledger"}
                    subtitle="clearance / retention"
                    x={545}
                    y={338}
                  />
                  <path
                    className={getVimanaParticleLayerAnimationClassName(
                      "degradation-products",
                      currentAnimationOptions,
                    )}
                    d="M454 190 C498 160 520 142 545 138"
                    fill="none"
                    stroke="#64748b"
                    strokeDasharray="7 7"
                    strokeWidth="2"
                  />
                  <path
                    className={getVimanaParticleLayerAnimationClassName(
                      "clearance-retention-ledger",
                      currentAnimationOptions,
                    )}
                    d="M462 295 C504 318 524 350 545 370"
                    fill="none"
                    stroke="#64748b"
                    strokeDasharray="7 7"
                    strokeWidth="2"
                  />
                  <text fill="#64748b" fontSize="12" fontWeight="800" x="478" y="176">
                    degradation markers
                  </text>
                  <text fill="#64748b" fontSize="12" fontWeight="800" x="477" y="331">
                    Fluxus pathway
                  </text>
                </g>
              ) : null}

              <FailureAttentionMarkers3d
                options={{
                  ...currentAnimationOptions,
                  showFailureMarkers:
                    currentAnimationOptions.showFailureMarkers &&
                    visibility.failureMarkers,
                }}
              />

              <g aria-hidden="true">
                <ellipse
                  cx="330"
                  cy="408"
                  fill="#0f172a"
                  opacity="0.08"
                  rx="150"
                  ry="22"
                />
              </g>
              <text fill="#334155" fontSize="12" fontWeight="850" x="210" y="432">
                translucent procedural layers; no microscopy, anatomy, or model asset
              </text>
            </svg>
          </div>
        </div>

        <LayerDetailCard layer={selectedLayer} metadataLabel={model.metadata.renderer} />
      </div>

      <section style={supportGridStyle}>
        <section style={supportCardStyle}>
          <h3 style={subheadingStyle}>Failure Marker Overlay</h3>
          <ul style={failureListStyle}>
            {model.failureMarkers.map((failureMarker) => (
              <li key={failureMarker}>{failureMarker}</li>
            ))}
          </ul>
        </section>

        <section style={assetPolicyStyle}>
          <h3 style={subheadingStyle}>Asset Policy Note</h3>
          <p style={bodyTextStyle}>{model.metadata.assetPolicyNote}</p>
          <p style={{ ...bodyTextStyle, marginTop: "8px" }}>
            {MODEL_ASSET_EXTERNAL_LOADING_DISABLED_NOTE}
          </p>
          <dl style={metadataGridStyle}>
            <MetadataLine label="Renderer" value={model.metadata.renderer} />
            <MetadataLine label="Model source" value={model.metadata.modelSource} />
            <MetadataLine
              label="License status"
              value={model.metadata.licenseStatus}
            />
            <MetadataLine
              label="External model required"
              value={String(model.metadata.requiresExternalModelAsset)}
            />
            <MetadataLine label="Attribution" value={model.metadata.attributionNote} />
            <MetadataLine
              label="Scientific-use boundary"
              value={model.metadata.scientificUseBoundary}
            />
          </dl>
        </section>
      </section>
    </section>
  );
}

const PAYLOAD_NODE_POSITIONS = [
  { cx: 304, cy: 260 },
  { cx: 326, cy: 231 },
  { cx: 354, cy: 259 },
  { cx: 334, cy: 279 },
];

function FailureAttentionMarkers3d({
  options,
}: {
  options: VimanaParticleAnimationOptions;
}) {
  const visibleMarkers = vimanaParticleFailureMarkers.filter((marker) =>
    shouldShowVimanaParticleFailureMarker(marker, options),
  );

  if (visibleMarkers.length === 0) {
    return null;
  }

  return (
    <g aria-label="Qualitative 3D failure attention markers">
      {visibleMarkers.map((marker) => (
        <FailureAttentionMarker3d
          key={marker.id}
          marker={marker}
          options={options}
        />
      ))}
    </g>
  );
}

function FailureAttentionMarker3d({
  marker,
  options,
}: {
  marker: VimanaParticleFailureMarker;
  options: VimanaParticleAnimationOptions;
}) {
  const x = Math.min(marker.x + 20, 710);
  const y = Math.min(marker.y + 38, 452);

  return (
    <g
      aria-label={`${marker.label}: ${marker.shortLabel}`}
      className={getVimanaParticleFailureMarkerClassName(marker, options)}
    >
      <title>{`${marker.label}: ${marker.shortLabel}`}</title>
      <circle cx={x} cy={y} r="8.5" />
      <path
        d={`M ${x - 4} ${y + 4} L ${x} ${y - 5} L ${x + 5} ${y + 4} Z`}
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </g>
  );
}

function VisibilityToggle({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: () => void;
}) {
  return (
    <label style={visibilityToggleStyle}>
      <input
        aria-label={`show/hide ${label.toLowerCase()}`}
        checked={checked}
        onChange={onChange}
        style={visibilityCheckboxStyle}
        type="checkbox"
      />
      <span style={visibilityTextStyle}>
        <strong style={visibilityLabelStyle}>{label}</strong>
        <span style={visibilityStatusStyle}>{checked ? "Visible" : "Hidden"}</span>
      </span>
    </label>
  );
}

function SelectableShell({
  fill,
  id,
  label,
  layerAnimationClassName,
  onKeyDown,
  onSelect,
  rx,
  ry,
  selected,
  stroke,
}: {
  fill: string;
  id: VimanaParticle3dLayerId;
  label: string;
  layerAnimationClassName?: string;
  onKeyDown: (
    event: KeyboardEvent<SVGGElement>,
    id: VimanaParticle3dLayerId,
  ) => void;
  onSelect: (id: VimanaParticle3dLayerId) => void;
  rx: number;
  ry: number;
  selected: boolean;
  stroke: string;
}) {
  return (
    <g
      aria-label={`Select ${label}`}
      onClick={() => onSelect(id)}
      onKeyDown={(event) => onKeyDown(event, id)}
      role="button"
      tabIndex={0}
      style={{ cursor: "pointer" }}
    >
      <ellipse
        className={layerAnimationClassName}
        cx="330"
        cy="250"
        fill={fill}
        filter="url(#vimana-3d-glow)"
        opacity={selected ? 0.98 : 0.78}
        rx={rx}
        ry={ry}
        stroke={selected ? auroraTokens.clinicalBlue : stroke}
        strokeWidth={selected ? 5 : 2}
      />
      <ellipse
        aria-hidden="true"
        cx="292"
        cy="214"
        fill="#ffffff"
        opacity="0.18"
        rx={rx * 0.36}
        ry={ry * 0.2}
      />
      <text
        fill={selected ? "#1d4ed8" : "#334155"}
        fontSize="13"
        fontWeight="850"
        textAnchor="middle"
        x="330"
        y={250 - ry - 8}
      >
        {label}
      </text>
    </g>
  );
}

function SelectableMarkerNode({
  fill,
  id,
  label,
  layerAnimationClassName,
  onKeyDown,
  onSelect,
  selected,
  subtitle,
  x,
  y,
}: {
  fill: string;
  id: VimanaParticle3dLayerId;
  label: string;
  layerAnimationClassName?: string;
  onKeyDown: (
    event: KeyboardEvent<SVGGElement>,
    id: VimanaParticle3dLayerId,
  ) => void;
  onSelect: (id: VimanaParticle3dLayerId) => void;
  selected: boolean;
  subtitle: string;
  x: number;
  y: number;
}) {
  return (
    <g
      aria-label={`Select ${label}`}
      onClick={() => onSelect(id)}
      onKeyDown={(event) => onKeyDown(event, id)}
      role="button"
      tabIndex={0}
      style={{ cursor: "pointer" }}
    >
      <rect
        className={layerAnimationClassName}
        fill={fill}
        height="74"
        rx="16"
        stroke={selected ? auroraTokens.clinicalBlue : "#64748b"}
        strokeWidth={selected ? 4 : 2}
        width="150"
        x={x}
        y={y}
      />
      <SvgTextLines
        anchor="start"
        color="#1f2937"
        fontSize={12}
        fontWeight={850}
        lines={splitNodeLabel(label)}
        x={x + 14}
        y={y + 27}
      />
      <text fill="#475569" fontSize="11" fontWeight="750" x={x + 14} y={y + 57}>
        {subtitle}
      </text>
    </g>
  );
}

function splitNodeLabel(label: string): string[] {
  if (label === "Degradation products") {
    return ["Degradation", "products"];
  }

  return [label];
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

function LayerDetailCard({
  layer,
  metadataLabel,
}: {
  layer: VimanaParticle3dLayer;
  metadataLabel: string;
}) {
  return (
    <article style={detailCardStyle}>
      <div style={detailHeaderStyle}>
        <div>
          <h3 style={detailTitleStyle}>{layer.label}</h3>
          <p style={bodyTextStyle}>Current status: {layer.currentStatus}</p>
        </div>
        <span style={statusBadgeStyle}>{metadataLabel}</span>
      </div>
      <DetailLine label="Intended role" value={layer.role} />
      <DetailLine
        label="Linked Vimana validation checkpoint"
        value={layer.linkedGate}
      />
      <DetailLine label="Linked material ledger" value={layer.ledger} />
      <DetailLine
        label="Main validation question"
        value={layer.validationQuestion}
      />
      <DetailLine label="Main failure mode" value={layer.failureMode} />
      <TagList label="Required controls" values={layer.controls} />
      <TagList label="Required assays / readouts" values={layer.assaysReadouts} />
    </article>
  );
}

function DetailLine({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: "11px" }}>
      <div style={smallLabelStyle}>{label}</div>
      <p style={bodyTextStyle}>{value}</p>
    </div>
  );
}

function TagList({ label, values }: { label: string; values: string[] }) {
  return (
    <div style={{ marginBottom: "11px" }}>
      <div style={smallLabelStyle}>{label}</div>
      <div style={chipWrapStyle}>
        {values.map((value) => (
          <span key={value} style={chipStyle}>
            {value}
          </span>
        ))}
      </div>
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

const assetPolicyStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: auroraTokens.radius,
  background: "#fffbeb",
  padding: "13px",
};

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const buttonWrapStyle: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "8px",
};

const chipStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#ffffff",
  color: "#334155",
  fontSize: "12px",
  fontWeight: 750,
  lineHeight: 1.25,
  padding: "5px 8px",
};

const chipWrapStyle: CSSProperties = {
  display: "flex",
  gap: "7px",
  flexWrap: "wrap",
};

const controlButtonStyle: CSSProperties = {
  border: `1px solid ${auroraTokens.cardBorder}`,
  borderRadius: "6px",
  background: "#ffffff",
  color: auroraTokens.textPrimary,
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 850,
  padding: "8px 10px",
};

const controlCardStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: auroraTokens.radius,
  background: "#f8fafc",
  padding: "13px",
};

const controlGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
  gap: "12px",
};

const detailCardStyle: CSSProperties = {
  alignSelf: "start",
  border: "1px solid #d8dee6",
  borderRadius: auroraTokens.radius,
  background: auroraTokens.cardBackground,
  boxShadow: auroraTokens.shadow,
  padding: "16px",
};

const detailHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
  marginBottom: "12px",
};

const detailTitleStyle: CSSProperties = {
  margin: "0 0 5px",
  color: auroraTokens.textPrimary,
  fontSize: "17px",
  lineHeight: 1.3,
};

const failureListStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
  gap: "8px 18px",
  margin: 0,
  paddingLeft: "18px",
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.5,
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
};

const layoutStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "16px",
};

const metadataGridStyle: CSSProperties = {
  display: "grid",
  gap: "8px",
  margin: "10px 0 0",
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

const panelStyle: CSSProperties = {
  display: "grid",
  gap: "14px",
};

const sceneShellStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: auroraTokens.radius,
  background: "#ffffff",
  marginTop: "12px",
  overflowX: "auto",
  padding: "12px",
};

const sceneStyle: CSSProperties = {
  display: "block",
  width: "100%",
  minWidth: "520px",
  height: "auto",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: auroraTokens.textPrimary,
  fontSize: "18px",
  lineHeight: 1.3,
};

const selectorButtonStyle: CSSProperties = {
  border: "1px solid",
  borderRadius: "8px",
  color: auroraTokens.textPrimary,
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 850,
  padding: "9px 10px",
  textAlign: "left",
};

const selectorGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
  gap: "8px",
};

const smallLabelStyle: CSSProperties = {
  color: auroraTokens.mutedText,
  fontSize: "11px",
  fontWeight: 850,
  letterSpacing: 0,
  lineHeight: 1.25,
  marginBottom: "4px",
  textTransform: "uppercase",
};

const smallTextStyle: CSSProperties = {
  margin: 0,
  color: auroraTokens.mutedText,
  fontSize: "12px",
  lineHeight: 1.4,
};

const statusBadgeStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#f8fafc",
  color: "#475569",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.2,
  padding: "5px 9px",
};

const subheadingStyle: CSSProperties = {
  margin: "0 0 10px",
  color: auroraTokens.textPrimary,
  fontSize: "15px",
  lineHeight: 1.3,
};

const supportCardStyle: CSSProperties = {
  border: "1px solid #d8dee6",
  borderRadius: auroraTokens.radius,
  background: "#f8fafc",
  padding: "13px",
};

const supportGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "12px",
};

const visibilityGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
  gap: "8px",
};

const visibilityToggleStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "7px",
  border: "1px solid #dbe4ef",
  borderRadius: "8px",
  background: "#ffffff",
  color: "#334155",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 750,
  minHeight: "48px",
  padding: "8px 10px",
};

const visibilityCheckboxStyle: CSSProperties = {
  accentColor: auroraTokens.clinicalBlue,
  flex: "0 0 auto",
};

const visibilityLabelStyle: CSSProperties = {
  color: auroraTokens.textPrimary,
  fontSize: "13px",
  lineHeight: 1.25,
};

const visibilityStatusStyle: CSSProperties = {
  color: auroraTokens.mutedText,
  fontSize: "12px",
  lineHeight: 1.25,
};

const visibilityTextStyle: CSSProperties = {
  display: "grid",
  gap: "2px",
};

const visualColumnStyle: CSSProperties = {
  minWidth: 0,
};

const warningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: auroraTokens.radius,
  background: "#fffbeb",
  padding: "12px",
};
