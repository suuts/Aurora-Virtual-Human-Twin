import { z } from "zod";

export const releaseChecklistStatusValues = [
  "Not checked",
  "Pass",
  "Needs work",
  "Blocker",
] as const;

export type ReleaseChecklistStatus =
  (typeof releaseChecklistStatusValues)[number];

export type ReleaseReadinessState =
  | "Private prototype only"
  | "Internal collaborator review"
  | "Public preview candidate"
  | "Public release blocked";

export type ReleaseChecklistCategory =
  | "Scientific boundary checks"
  | "Evidence integrity checks"
  | "Open-source readiness checks"
  | "Software-quality checks";

export interface ReleaseChecklistItem {
  category: ReleaseChecklistCategory;
  id: string;
  label: string;
}

export type ReleaseReadinessStatusMap = Record<
  string,
  ReleaseChecklistStatus
>;

export interface ReleaseReadinessEvaluation {
  blockers: ReleaseChecklistItem[];
  needsWork: ReleaseChecklistItem[];
  recommendedNextActions: string[];
  state: ReleaseReadinessState;
}

export const privateCollaboratorOnboardingNote =
  "Trusted collaborators may be added privately before public release. They should read README, DISCLAIMER, CONTRIBUTING, AGENTS.md, and the scientific boundaries documentation before contributing.";

export const beforePublicReleaseChecklistItems = [
  "choose final license",
  "review README",
  "review DISCLAIMER",
  "remove generated files from tracking if needed",
  "verify no secrets or private data",
  "verify npm.cmd test passes",
  "verify npm.cmd run build passes",
  "review unsupported claims",
  "review evidence labels",
  "review public safety language",
  "review 3D model asset policy",
] as const;

export const releaseReadinessStatusMapSchema = z.record(
  z.string(),
  z.enum(releaseChecklistStatusValues),
);

export const releaseChecklistItems: ReleaseChecklistItem[] = [
  {
    id: "educational-language-visible",
    category: "Scientific boundary checks",
    label: "educational-only language visible",
  },
  {
    id: "not-medical-advice",
    category: "Scientific boundary checks",
    label: "not medical advice",
  },
  {
    id: "not-dosing-guidance",
    category: "Scientific boundary checks",
    label: "not dosing guidance",
  },
  {
    id: "not-clinical-decision-support",
    category: "Scientific boundary checks",
    label: "not clinical decision support",
  },
  {
    id: "not-regulatory-qualification",
    category: "Scientific boundary checks",
    label: "not regulatory qualification",
  },
  {
    id: "not-product-validation",
    category: "Scientific boundary checks",
    label: "not product validation",
  },
  {
    id: "imported-evidence-unverified-label",
    category: "Scientific boundary checks",
    label: "imported evidence labelled user-supplied / unverified",
  },
  {
    id: "review-reports-planning-only",
    category: "Scientific boundary checks",
    label: "review reports labelled planning documents only",
  },
  {
    id: "local-data-privacy-panel-present",
    category: "Scientific boundary checks",
    label: "local data privacy panel present",
  },
  {
    id: "reset-controls-present",
    category: "Scientific boundary checks",
    label: "reset controls present",
  },
  {
    id: "no-private-data-warning-present",
    category: "Scientific boundary checks",
    label: "no private data warning present",
  },
  {
    id: "before-sharing-checklist-present",
    category: "Scientific boundary checks",
    label: "before-sharing checklist present",
  },
  {
    id: "no-fake-evidence",
    category: "Evidence integrity checks",
    label: "no fake evidence",
  },
  {
    id: "no-fake-references",
    category: "Evidence integrity checks",
    label: "no fake references",
  },
  {
    id: "no-fake-dois",
    category: "Evidence integrity checks",
    label: "no fake DOIs",
  },
  {
    id: "no-fake-quantitative-material-fate-data",
    category: "Evidence integrity checks",
    label: "no fake quantitative material-fate data",
  },
  {
    id: "evidence-no-auto-gate-status",
    category: "Evidence integrity checks",
    label: "evidence does not auto-change checkpoint status",
  },
  {
    id: "references-no-auto-claim-support",
    category: "Evidence integrity checks",
    label: "references do not auto-support claims",
  },
  {
    id: "rubric-no-validation",
    category: "Evidence integrity checks",
    label: "rubric scores do not validate gates or claims",
  },
  {
    id: "human-review-warning-visible",
    category: "Evidence integrity checks",
    label: "human review warning visible",
  },
  {
    id: "readme-present",
    category: "Open-source readiness checks",
    label: "README.md present",
  },
  {
    id: "agents-instructions-present",
    category: "Open-source readiness checks",
    label: "AGENTS.md present (manual repository check)",
  },
  {
    id: "disclaimer-present",
    category: "Open-source readiness checks",
    label: "DISCLAIMER.md present (manual repository check)",
  },
  {
    id: "docs-folder-present",
    category: "Open-source readiness checks",
    label: "docs folder present (manual repository check)",
  },
  {
    id: "contributor-quickstart-present",
    category: "Open-source readiness checks",
    label: "docs/CONTRIBUTOR_QUICKSTART.md present (manual repository check)",
  },
  {
    id: "scientific-boundaries-doc-present",
    category: "Open-source readiness checks",
    label: "docs/SCIENTIFIC_BOUNDARIES.md present (manual repository check)",
  },
  {
    id: "contribution-roadmap-present",
    category: "Open-source readiness checks",
    label: "docs/CONTRIBUTION_ROADMAP.md present (manual repository check)",
  },
  {
    id: "model-asset-policy-present",
    category: "Open-source readiness checks",
    label: "3D model asset policy present",
  },
  {
    id: "no-unlicensed-3d-assets",
    category: "Open-source readiness checks",
    label: "no unlicensed 3D assets committed",
  },
  {
    id: "no-patient-identifiable-3d-data",
    category: "Open-source readiness checks",
    label: "no patient-identifiable 3D data present",
  },
  {
    id: "model-attribution-reviewed",
    category: "Open-source readiness checks",
    label: "model attribution reviewed",
  },
  {
    id: "external-models-approved-before-public-release",
    category: "Open-source readiness checks",
    label: "external models approved before public release",
  },
  {
    id: "license-selected",
    category: "Open-source readiness checks",
    label: "license selected",
  },
  {
    id: "license-options-present",
    category: "Open-source readiness checks",
    label: "LICENSE_OPTIONS.md present (manual repository check)",
  },
  {
    id: "contributing-guide-present",
    category: "Open-source readiness checks",
    label: "CONTRIBUTING.md present (manual repository check)",
  },
  {
    id: "code-of-conduct-present",
    category: "Open-source readiness checks",
    label: "CODE_OF_CONDUCT.md present (manual repository check)",
  },
  {
    id: "issue-templates-present",
    category: "Open-source readiness checks",
    label: ".github/ISSUE_TEMPLATE files present (manual repository check)",
  },
  {
    id: "pull-request-template-present",
    category: "Open-source readiness checks",
    label: ".github/PULL_REQUEST_TEMPLATE.md present (manual repository check)",
  },
  {
    id: "security-contact-policy-present",
    category: "Open-source readiness checks",
    label: "SECURITY.md present (manual repository check)",
  },
  {
    id: "npm-test-passes",
    category: "Software-quality checks",
    label: "npm test passes",
  },
  {
    id: "npm-build-passes",
    category: "Software-quality checks",
    label: "npm run build passes",
  },
  {
    id: "core-free-of-ui-imports",
    category: "Software-quality checks",
    label: "src/core has no React / Three / DOM / CSS imports",
  },
  {
    id: "generated-files-ignored",
    category: "Software-quality checks",
    label: "generated files ignored",
  },
  {
    id: "node-modules-not-committed",
    category: "Software-quality checks",
    label: "node_modules not committed",
  },
  {
    id: "no-secrets-api-keys",
    category: "Software-quality checks",
    label: "no secret/API keys in repo",
  },
  {
    id: "no-private-human-data",
    category: "Software-quality checks",
    label: "no private human/patient/volunteer data in repo",
  },
];

export function getDefaultReleaseReadinessStatuses(): ReleaseReadinessStatusMap {
  return Object.fromEntries(
    releaseChecklistItems.map((item) => [item.id, "Not checked"]),
  );
}

export function mergeReleaseReadinessStatuses(
  savedStatuses: Partial<ReleaseReadinessStatusMap> | undefined,
): ReleaseReadinessStatusMap {
  const merged = getDefaultReleaseReadinessStatuses();

  for (const item of releaseChecklistItems) {
    const savedStatus = savedStatuses?.[item.id];

    if (savedStatus !== undefined) {
      merged[item.id] = savedStatus;
    }
  }

  return merged;
}

export function updateReleaseReadinessStatus(
  statuses: ReleaseReadinessStatusMap,
  itemId: string,
  status: ReleaseChecklistStatus,
): ReleaseReadinessStatusMap {
  return {
    ...statuses,
    [itemId]: status,
  };
}

export function evaluateReleaseReadiness(
  statuses: ReleaseReadinessStatusMap,
): ReleaseReadinessEvaluation {
  const blockers = releaseChecklistItems.filter(
    (item) => statuses[item.id] === "Blocker",
  );
  const needsWork = releaseChecklistItems.filter(
    (item) => statuses[item.id] === "Needs work",
  );
  const safetyEvidenceSoftwareItems = releaseChecklistItems.filter(
    (item) => item.category !== "Open-source readiness checks",
  );
  const openSourceItems = releaseChecklistItems.filter(
    (item) => item.category === "Open-source readiness checks",
  );
  const safetyEvidenceSoftwarePass = safetyEvidenceSoftwareItems.every(
    (item) => statuses[item.id] === "Pass",
  );
  const openSourcePass = openSourceItems.every(
    (item) => statuses[item.id] === "Pass",
  );

  if (blockers.length > 0) {
    return {
      blockers,
      needsWork,
      recommendedNextActions: getRecommendedReleaseActions(statuses),
      state: "Public release blocked",
    };
  }

  if (needsWork.length > 0) {
    return {
      blockers,
      needsWork,
      recommendedNextActions: getRecommendedReleaseActions(statuses),
      state: "Internal collaborator review",
    };
  }

  if (safetyEvidenceSoftwarePass && openSourcePass) {
    return {
      blockers,
      needsWork,
      recommendedNextActions: getRecommendedReleaseActions(statuses),
      state: "Public preview candidate",
    };
  }

  if (safetyEvidenceSoftwarePass && !openSourcePass) {
    return {
      blockers,
      needsWork,
      recommendedNextActions: getRecommendedReleaseActions(statuses),
      state: "Internal collaborator review",
    };
  }

  return {
    blockers,
    needsWork,
    recommendedNextActions: getRecommendedReleaseActions(statuses),
    state: "Private prototype only",
  };
}

export function getReleaseBlockingItems(
  statuses: ReleaseReadinessStatusMap,
): ReleaseChecklistItem[] {
  return releaseChecklistItems.filter((item) =>
    ["Needs work", "Blocker"].includes(statuses[item.id] ?? "Not checked"),
  );
}

export function getRecommendedReleaseActions(
  statuses: ReleaseReadinessStatusMap,
): string[] {
  const actions = new Set<string>();
  const nonPass = (id: string) => statuses[id] !== "Pass";
  const statusIsProblem = (id: string) =>
    ["Needs work", "Blocker"].includes(statuses[id] ?? "Not checked");

  if (nonPass("license-selected")) {
    actions.add("Choose license before public release.");
  }

  if (nonPass("agents-instructions-present")) {
    actions.add("Add or review AGENTS.md before inviting AI-assisted contributors.");
  }

  if (nonPass("disclaimer-present")) {
    actions.add("Add DISCLAIMER.md and confirm educational-only boundaries.");
  }

  if (nonPass("contributing-guide-present")) {
    actions.add("Add CONTRIBUTING.md.");
  }

  if (nonPass("contributor-quickstart-present")) {
    actions.add("Add docs/CONTRIBUTOR_QUICKSTART.md.");
  }

  if (nonPass("model-asset-policy-present")) {
    actions.add("Add or review docs/3D_MODEL_ASSET_POLICY.md before enabling model assets.");
  }

  if (
    statusIsProblem("no-unlicensed-3d-assets") ||
    statusIsProblem("no-patient-identifiable-3d-data") ||
    statusIsProblem("model-attribution-reviewed") ||
    statusIsProblem("external-models-approved-before-public-release")
  ) {
    actions.add("Complete 3D model licensing, attribution, and public-release asset review.");
  }

  if (nonPass("code-of-conduct-present")) {
    actions.add("Add CODE_OF_CONDUCT.md.");
  }

  if (nonPass("pull-request-template-present")) {
    actions.add("Add .github/PULL_REQUEST_TEMPLATE.md.");
  }

  if (statusIsProblem("generated-files-ignored")) {
    actions.add("Update .gitignore and remove generated files from Git tracking.");
  }

  if (statusIsProblem("imported-evidence-unverified-label")) {
    actions.add("Add unverified / planning-only labels for imported evidence.");
  }

  if (
    statusIsProblem("local-data-privacy-panel-present") ||
    statusIsProblem("reset-controls-present") ||
    statusIsProblem("no-private-data-warning-present") ||
    statusIsProblem("before-sharing-checklist-present")
  ) {
    actions.add("Confirm local data privacy controls and before-sharing warnings are visible.");
  }

  if (
    statusIsProblem("not-medical-advice") ||
    statusIsProblem("not-dosing-guidance") ||
    statusIsProblem("not-clinical-decision-support") ||
    statusIsProblem("not-regulatory-qualification") ||
    statusIsProblem("not-product-validation")
  ) {
    actions.add("Rewrite clinical, dosing, regulatory, product, or therapy language before public release.");
  }

  if (actions.size === 0) {
    actions.add(
      "Continue human safety review before any public repository change.",
    );
  }

  return Array.from(actions);
}

export function countReleaseStatuses(
  statuses: ReleaseReadinessStatusMap,
): Record<ReleaseChecklistStatus, number> {
  const counts: Record<ReleaseChecklistStatus, number> = {
    "Not checked": 0,
    Pass: 0,
    "Needs work": 0,
    Blocker: 0,
  };

  for (const item of releaseChecklistItems) {
    counts[statuses[item.id] ?? "Not checked"] += 1;
  }

  return counts;
}

export function getReleaseReadinessSearchText(): string {
  return [
    "Public Release Readiness / Safety Audit",
    "This checklist helps decide whether the project is safe to share publicly. It does not validate the model, materials, evidence, or Vimana candidate.",
    "Do not make the repository public until release blockers are resolved and safety language is reviewed.",
    privateCollaboratorOnboardingNote,
    "Before making public",
    ...beforePublicReleaseChecklistItems,
    "manual repository check",
    ...releaseChecklistStatusValues,
    ...releaseChecklistItems.flatMap((item) => [item.category, item.label]),
  ].join(" ");
}
