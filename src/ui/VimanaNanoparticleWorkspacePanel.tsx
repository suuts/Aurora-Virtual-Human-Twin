import { useState, type CSSProperties, type ReactNode } from "react";
import type { ClaimEntry } from "./claimsLedgerModel";
import type { ImportedEvidenceEntry } from "./evidenceJsonModel";
import type { EvidenceQualityReview } from "./evidenceQualityRubricModel";
import type { ModelAssetMetadata } from "./models/modelAssetRegistryModel";
import type { NanocarrierParameterPack } from "./nanocarriers/nanocarrierParameterPackModel";
import type { ReferenceEntry } from "./referenceRegistryModel";
import { VimanaArchitectureMapPanel } from "./VimanaArchitectureMapPanel";
import { VimanaParticle3dPrototypePanel } from "./VimanaParticle3dPrototypePanel";
import { VimanaParticleSchematicPanel } from "./VimanaParticleSchematicPanel";
import { VimanaTraceabilityMatrixPanel } from "./VimanaTraceabilityMatrixPanel";
import { ModelAssetRegistryPanel } from "./ModelAssetRegistryPanel";
import {
  getDefaultVimanaParticleAnimationOptions,
  VIMANA_PARTICLE_ANIMATION_EXPLANATION,
  type VimanaParticleAnimationOptions,
} from "./vimanaParticleAnimationModel";
import {
  getVimanaParticleRegionById,
  getVimanaParticleSchematicModel,
  type VimanaParticleRegion,
  type VimanaParticleRegionId,
} from "./vimanaParticleSchematicModel";
import {
  defaultVimanaNanoparticleWorkspaceTabId,
  vimanaLayerQuickSelectItems,
  vimanaNanoparticleWorkspaceTabs,
  type VimanaNanoparticleWorkspaceTabId,
} from "./vimanaNanoparticleWorkspaceModel";

export function VimanaNanoparticleWorkspacePanel({
  claimEntries,
  evidenceEntries,
  evidenceQualityReviews,
  importedModelAssets,
  onImportedModelAssetsChange,
  onTraceabilityReviewerNotesChange,
  parameterPackEntries,
  referenceEntries,
  traceabilityReviewerNotes,
}: {
  claimEntries: ClaimEntry[];
  evidenceEntries: ImportedEvidenceEntry[];
  evidenceQualityReviews: EvidenceQualityReview[];
  importedModelAssets: ModelAssetMetadata[];
  onImportedModelAssetsChange: (assets: ModelAssetMetadata[]) => void;
  onTraceabilityReviewerNotesChange: (notes: Record<string, string>) => void;
  parameterPackEntries?: NanocarrierParameterPack[];
  referenceEntries: ReferenceEntry[];
  traceabilityReviewerNotes: Record<string, string>;
}) {
  const [selectedTabId, setSelectedTabId] =
    useState<VimanaNanoparticleWorkspaceTabId>(
      defaultVimanaNanoparticleWorkspaceTabId,
    );
  const [selectedLayerId, setSelectedLayerId] =
    useState<VimanaParticleRegionId>("bpmo-core");
  const [animateParticlePlanningCues, setAnimateParticlePlanningCues] =
    useState(true);
  const [showParticleFailureMarkers, setShowParticleFailureMarkers] =
    useState(true);
  const [highlightSelectedParticleLayerOnly, setHighlightSelectedParticleLayerOnly] =
    useState(true);
  const [particleReducedMotion, setParticleReducedMotion] = useState(() =>
    getInitialParticleReducedMotionPreference(),
  );
  const selectedLayer = getVimanaParticleRegionById(selectedLayerId);
  const particleAnimationOptions: VimanaParticleAnimationOptions = {
    ...getDefaultVimanaParticleAnimationOptions(
      selectedLayerId,
      particleReducedMotion,
    ),
    animateParticlePlanningCues,
    highlightSelectedLayerOnly: highlightSelectedParticleLayerOnly,
    showFailureMarkers: showParticleFailureMarkers,
  };

  return (
    <section aria-labelledby="vimana-nanoparticle-workspace-title" style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <h2
            id="vimana-nanoparticle-workspace-title"
            style={sectionTitleStyle}
          >
            Vimana Particle Workspace
          </h2>
          <p style={bodyTextStyle}>
            Organized particle workspace for the theoretical BPMO-PEtG-ELH
            candidate visuals and procedural model metadata. Comparator
            materials remain supporting baselines outside this particle view.
          </p>
        </div>
        <span style={statusBadgeStyle}>theoretical / not evaluated</span>
      </div>

      <StatusStrip />

      <ParticleAnimationControls
        animateParticlePlanningCues={animateParticlePlanningCues}
        highlightSelectedLayerOnly={highlightSelectedParticleLayerOnly}
        onAnimateParticlePlanningCuesChange={setAnimateParticlePlanningCues}
        onHighlightSelectedLayerOnlyChange={setHighlightSelectedParticleLayerOnly}
        onReducedMotionChange={setParticleReducedMotion}
        onShowFailureMarkersChange={setShowParticleFailureMarkers}
        reducedMotion={particleReducedMotion}
        showFailureMarkers={showParticleFailureMarkers}
      />

      <section style={quickSelectStyle}>
        <div>
          <h3 style={subheadingStyle}>Layer quick select</h3>
          <p style={smallTextStyle}>
            Syncs the selected layer across the particle schematic, 3D
            prototype, architecture map, and traceability row where practical.
          </p>
        </div>
        <div
          aria-label="Vimana layer quick select"
          role="group"
          style={quickSelectButtonWrapStyle}
        >
          {vimanaLayerQuickSelectItems.map((item) => {
            const selected = item.id === selectedLayerId;

            return (
              <button
                key={item.id}
                aria-pressed={selected}
                onClick={() => setSelectedLayerId(item.id)}
                style={{
                  ...quickSelectButtonStyle,
                  background: selected ? "#eff6ff" : "#ffffff",
                  borderColor: selected ? "#2563eb" : "#cbd5e1",
                  color: selected ? "#1d4ed8" : "#334155",
                  boxShadow: selected ? "inset 0 -3px 0 #2563eb" : "none",
                }}
                type="button"
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      <div aria-label="Vimana workspace tabs" role="tablist" style={tabListStyle}>
        {vimanaNanoparticleWorkspaceTabs.map((tab) => {
          const selected = selectedTabId === tab.id;

          return (
            <button
              key={tab.id}
              aria-controls={`vimana-workspace-tabpanel-${tab.id}`}
              aria-selected={selected}
              id={`vimana-workspace-tab-${tab.id}`}
              onClick={() => setSelectedTabId(tab.id)}
              role="tab"
              style={{
                ...tabButtonStyle,
                background: selected ? "#eff6ff" : "#ffffff",
                borderColor: selected ? "#2563eb" : "#d8dee6",
                color: selected ? "#1d4ed8" : "#334155",
              }}
              type="button"
            >
              <span style={tabLabelStyle}>{tab.label}</span>
              <span style={tabDescriptionStyle}>{tab.description}</span>
            </button>
          );
        })}
      </div>

      <WorkspaceTabPanel
        active={selectedTabId === "particle-overview"}
        id="particle-overview"
      >
        <ParticleOverview
          onSelectedLayerChange={setSelectedLayerId}
          selectedLayer={selectedLayer}
          selectedLayerId={selectedLayerId}
        />
      </WorkspaceTabPanel>

      <WorkspaceTabPanel
        active={selectedTabId === "particle-schematic-2d"}
        id="particle-schematic-2d"
      >
        <VimanaParticleSchematicPanel
          animationOptions={particleAnimationOptions}
          onSelectedRegionIdChange={setSelectedLayerId}
          selectedRegionId={selectedLayerId}
        />
      </WorkspaceTabPanel>

      <WorkspaceTabPanel
        active={selectedTabId === "particle-prototype-3d"}
        id="particle-prototype-3d"
      >
        <VimanaParticle3dPrototypePanel
          animationOptions={particleAnimationOptions}
          onSelectedLayerIdChange={setSelectedLayerId}
          selectedLayerId={selectedLayerId}
        />
      </WorkspaceTabPanel>

      <WorkspaceTabPanel
        active={selectedTabId === "architecture-map"}
        id="architecture-map"
      >
        <VimanaArchitectureMapPanel
          onSelectedElementIdChange={setSelectedLayerId}
          selectedElementId={selectedLayerId}
        />
      </WorkspaceTabPanel>

      <WorkspaceTabPanel
        active={selectedTabId === "traceability-matrix"}
        id="traceability-matrix"
      >
        <VimanaTraceabilityMatrixPanel
          claimEntries={claimEntries}
          evidenceEntries={evidenceEntries}
          evidenceQualityReviews={evidenceQualityReviews}
          onReviewerNotesChange={onTraceabilityReviewerNotesChange}
          onSelectedLayerIdChange={setSelectedLayerId}
          parameterPackEntries={parameterPackEntries}
          referenceEntries={referenceEntries}
          reviewerNotes={traceabilityReviewerNotes}
          selectedLayerId={selectedLayerId}
        />
      </WorkspaceTabPanel>

      <WorkspaceTabPanel
        active={selectedTabId === "model-asset-registry"}
        id="model-asset-registry"
      >
        <ModelAssetRegistryPanel
          importedAssets={importedModelAssets}
          onImportedAssetsChange={onImportedModelAssetsChange}
        />
      </WorkspaceTabPanel>
    </section>
  );
}

function ParticleAnimationControls({
  animateParticlePlanningCues,
  highlightSelectedLayerOnly,
  onAnimateParticlePlanningCuesChange,
  onHighlightSelectedLayerOnlyChange,
  onReducedMotionChange,
  onShowFailureMarkersChange,
  reducedMotion,
  showFailureMarkers,
}: {
  animateParticlePlanningCues: boolean;
  highlightSelectedLayerOnly: boolean;
  onAnimateParticlePlanningCuesChange: (value: boolean) => void;
  onHighlightSelectedLayerOnlyChange: (value: boolean) => void;
  onReducedMotionChange: (value: boolean) => void;
  onShowFailureMarkersChange: (value: boolean) => void;
  reducedMotion: boolean;
  showFailureMarkers: boolean;
}) {
  return (
    <section
      aria-label="Qualitative particle animation controls"
      style={animationControlsStyle}
    >
      <div>
        <h3 style={subheadingStyle}>Qualitative particle animation controls</h3>
        <p style={bodyTextStyle}>{VIMANA_PARTICLE_ANIMATION_EXPLANATION}</p>
      </div>
      <div style={animationToggleGridStyle}>
        <AnimationToggle
          checked={animateParticlePlanningCues}
          label="Animate particle planning cues"
          onChange={onAnimateParticlePlanningCuesChange}
        />
        <AnimationToggle
          checked={showFailureMarkers}
          label="Show failure markers"
          onChange={onShowFailureMarkersChange}
        />
        <AnimationToggle
          checked={highlightSelectedLayerOnly}
          label="Highlight selected layer only"
          onChange={onHighlightSelectedLayerOnlyChange}
        />
        <AnimationToggle
          checked={reducedMotion}
          label="Reduced motion"
          onChange={onReducedMotionChange}
        />
      </div>
    </section>
  );
}

function AnimationToggle({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <label style={animationToggleStyle}>
      <input
        aria-label={label}
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
        style={animationCheckboxStyle}
        type="checkbox"
      />
      <span style={animationToggleTextStyle}>
        <strong style={animationToggleLabelStyle}>{label}</strong>
        <span style={animationToggleStatusStyle}>
          {checked ? "Enabled" : "Disabled"}
        </span>
      </span>
    </label>
  );
}

function StatusStrip() {
  const statuses = [
    "theoretical only",
    "not synthesized",
    "not characterized",
    "not experimentally validated",
    "not clinical",
    "procedural visual fallback only",
  ];

  return (
    <section aria-label="Vimana status strip" style={statusStripStyle}>
      {statuses.map((status) => (
        <span key={status} style={statusChipStyle}>
          {status}
        </span>
      ))}
    </section>
  );
}

function ParticleOverview({
  onSelectedLayerChange,
  selectedLayer,
  selectedLayerId,
}: {
  onSelectedLayerChange: (id: VimanaParticleRegionId) => void;
  selectedLayer: VimanaParticleRegion;
  selectedLayerId: VimanaParticleRegionId;
}) {
  const model = getVimanaParticleSchematicModel();

  return (
    <section aria-labelledby="particle-overview-title" style={overviewStyle}>
      <div style={overviewHeaderStyle}>
        <div>
          <h3 id="particle-overview-title" style={subheadingStyle}>
            Particle Overview
          </h3>
          <p style={bodyTextStyle}>
            Compact layer summary for the theoretical candidate. This overview
            is not evidence or validation.
          </p>
        </div>
        <span style={statusBadgeStyle}>current status: theoretical / not evaluated</span>
      </div>

      <section style={overviewWarningStyle}>
        <h4 style={minorHeadingStyle}>Planning boundary</h4>
        <p style={bodyTextStyle}>
          BPMO-PEtG-ELH is a theoretical validation-planning candidate. This
          workspace does not show experimental results, material success, or
          validation.
        </p>
      </section>

      <div style={overviewGridStyle}>
        {model.regions.map((region) => {
          const selected = region.id === selectedLayerId;

          return (
            <button
              key={region.id}
              aria-pressed={selected}
              onClick={() => onSelectedLayerChange(region.id)}
              style={{
                ...overviewCardStyle,
                borderColor: selected ? "#2563eb" : "#d8dee6",
                background: selected ? "#eff6ff" : "#ffffff",
                boxShadow: selected ? "inset 4px 0 0 #2563eb" : "none",
              }}
              type="button"
            >
              <span style={overviewCardTitleStyle}>{region.label}</span>
              <span style={overviewCardTextStyle}>{region.role}</span>
              <span style={overviewCardStatusStyle}>{region.currentStatus}</span>
            </button>
          );
        })}
      </div>

      <section style={selectedOverviewStyle}>
        <h4 style={minorHeadingStyle}>Selected layer: {selectedLayer.label}</h4>
        <p style={bodyTextStyle}>{selectedLayer.validationQuestion}</p>
        <dl style={selectedOverviewGridStyle}>
          <OverviewDetail label="Role" value={selectedLayer.role} />
          <OverviewDetail label="Main failure mode" value={selectedLayer.failureMode} />
          <OverviewDetail label="Linked gate" value={selectedLayer.linkedGate} />
          <OverviewDetail label="Fluxus / ledger link" value={selectedLayer.ledger} />
        </dl>
      </section>
    </section>
  );
}

function OverviewDetail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt style={smallLabelStyle}>{label}</dt>
      <dd style={detailValueStyle}>{value}</dd>
    </div>
  );
}

function WorkspaceTabPanel({
  active,
  children,
  id,
}: {
  active: boolean;
  children: ReactNode;
  id: VimanaNanoparticleWorkspaceTabId;
}) {
  return (
    <section
      aria-labelledby={`vimana-workspace-tab-${id}`}
      hidden={!active}
      id={`vimana-workspace-tabpanel-${id}`}
      role="tabpanel"
      style={{
        ...tabPanelStyle,
        display: active ? "block" : "none",
      }}
    >
      {children}
    </section>
  );
}

function getInitialParticleReducedMotionPreference(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const animationCheckboxStyle: CSSProperties = {
  accentColor: "#2563eb",
  flex: "0 0 auto",
};

const animationControlsStyle: CSSProperties = {
  display: "grid",
  gap: "12px",
  border: "1px solid #bfdbfe",
  borderRadius: "8px",
  background: "#eff6ff",
  marginTop: "12px",
  padding: "12px",
};

const animationToggleGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
  gap: "8px",
};

const animationToggleLabelStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "13px",
  lineHeight: 1.25,
};

const animationToggleStatusStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "12px",
  lineHeight: 1.25,
};

const animationToggleStyle: CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  border: "1px solid #cbd5e1",
  borderRadius: "8px",
  background: "#ffffff",
  color: "#334155",
  cursor: "pointer",
  minHeight: "50px",
  padding: "8px 10px",
};

const animationToggleTextStyle: CSSProperties = {
  display: "grid",
  gap: "2px",
};

const bodyTextStyle: CSSProperties = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.55,
};

const detailValueStyle: CSSProperties = {
  margin: 0,
  color: "#1f2937",
  fontSize: "13px",
  lineHeight: 1.45,
};

const headerStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "14px",
  flexWrap: "wrap",
  marginBottom: "14px",
};

const minorHeadingStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "14px",
  lineHeight: 1.3,
};

const overviewCardStatusStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.35,
};

const overviewCardStyle: CSSProperties = {
  display: "grid",
  gap: "7px",
  border: "1px solid",
  borderRadius: "8px",
  color: "#334155",
  cursor: "pointer",
  font: "inherit",
  minHeight: "132px",
  padding: "12px",
  textAlign: "left",
};

const overviewCardTextStyle: CSSProperties = {
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.45,
};

const overviewCardTitleStyle: CSSProperties = {
  color: "#1f2937",
  fontSize: "15px",
  fontWeight: 850,
  lineHeight: 1.3,
};

const overviewGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))",
  gap: "10px",
};

const overviewHeaderStyle: CSSProperties = {
  display: "flex",
  alignItems: "flex-start",
  justifyContent: "space-between",
  gap: "12px",
  flexWrap: "wrap",
  marginBottom: "12px",
};

const overviewStyle: CSSProperties = {
  display: "grid",
  gap: "14px",
};

const overviewWarningStyle: CSSProperties = {
  border: "1px solid #fcd34d",
  borderRadius: "8px",
  background: "#fffbeb",
  padding: "12px",
};

const panelStyle: CSSProperties = {
  background: "#ffffff",
  border: "1px solid #d8dee6",
  borderRadius: "8px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.06)",
  padding: "18px 20px",
};

const quickSelectButtonStyle: CSSProperties = {
  border: "1px solid",
  borderRadius: "999px",
  cursor: "pointer",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.25,
  padding: "7px 10px",
};

const quickSelectButtonWrapStyle: CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
};

const quickSelectStyle: CSSProperties = {
  display: "grid",
  gap: "10px",
  border: "1px solid #e5eaf0",
  borderRadius: "8px",
  background: "#f8fafc",
  marginTop: "12px",
  padding: "12px",
};

const sectionTitleStyle: CSSProperties = {
  margin: "0 0 8px",
  color: "#1f2937",
  fontSize: "20px",
  lineHeight: 1.25,
};

const selectedOverviewGridStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(220px, 100%), 1fr))",
  gap: "10px",
  margin: 0,
};

const selectedOverviewStyle: CSSProperties = {
  border: "1px solid #bfdbfe",
  borderRadius: "8px",
  background: "#eff6ff",
  padding: "12px",
};

const smallLabelStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "11px",
  fontWeight: 850,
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

const statusChipStyle: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  border: "1px solid #cbd5e1",
  borderRadius: "999px",
  background: "#ffffff",
  color: "#334155",
  fontSize: "12px",
  fontWeight: 850,
  lineHeight: 1.2,
  padding: "6px 9px",
};

const statusStripStyle: CSSProperties = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
  borderBottom: "1px solid #e5eaf0",
  borderTop: "2px solid #d6b25e",
  padding: "12px 0",
};

const subheadingStyle: CSSProperties = {
  margin: "0 0 6px",
  color: "#1f2937",
  fontSize: "15px",
  lineHeight: 1.3,
};

const tabButtonStyle: CSSProperties = {
  display: "grid",
  gap: "4px",
  border: "1px solid",
  borderRadius: "8px",
  cursor: "pointer",
  minHeight: "64px",
  padding: "10px",
  textAlign: "left",
};

const tabDescriptionStyle: CSSProperties = {
  color: "#64748b",
  fontSize: "12px",
  fontWeight: 650,
  lineHeight: 1.35,
};

const tabLabelStyle: CSSProperties = {
  fontSize: "13px",
  fontWeight: 900,
  lineHeight: 1.25,
};

const tabListStyle: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(190px, 100%), 1fr))",
  gap: "8px",
  marginTop: "14px",
};

const tabPanelStyle: CSSProperties = {
  marginTop: "14px",
};
