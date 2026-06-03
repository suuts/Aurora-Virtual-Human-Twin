import { z } from "zod";
import {
  formatEvidenceValue,
  type ImportedEvidenceEntry,
} from "./evidenceJsonModel";
import { getVimanaHarness } from "./vimanaHarnessModel";

export const referenceSourceTypeValues = [
  "peer-reviewed paper",
  "preprint",
  "assay report",
  "dataset",
  "regulatory document",
  "internal note",
  "educational placeholder",
  "unknown",
  "not supplied",
] as const;

export const referenceVerificationStatusValues = [
  "not supplied",
  "user-supplied / unverified",
  "needs review",
  "reviewed",
  "conflicting",
  "rejected",
] as const;

export type ReferenceSourceType = (typeof referenceSourceTypeValues)[number];
export type ReferenceVerificationStatus =
  (typeof referenceVerificationStatusValues)[number];

export type ReferenceFilter =
  | "All"
  | "Checkpoint 1 / Assembly"
  | "Checkpoint 2 / Gate trigger"
  | "Checkpoint 3 / Core degradation"
  | "Checkpoint 4 / Biological interface"
  | "Checkpoint 5 / Material fate"
  | "Comparator controls"
  | "Needs review"
  | "Conflicting / rejected";

export const referenceFilterOptions: ReferenceFilter[] = [
  "All",
  "Checkpoint 1 / Assembly",
  "Checkpoint 2 / Gate trigger",
  "Checkpoint 3 / Core degradation",
  "Checkpoint 4 / Biological interface",
  "Checkpoint 5 / Material fate",
  "Comparator controls",
  "Needs review",
  "Conflicting / rejected",
];

const nullableTextSchema = z.string().nullable().optional().default(null);

export const referenceEntrySchema = z.object({
  authorsOrOrganization: nullableTextSchema,
  citationText: nullableTextSchema,
  doi: nullableTextSchema,
  limitationsNotes: nullableTextSchema,
  linkedComparatorControl: nullableTextSchema,
  linkedEvidenceIds: z.array(z.string()).nullable().optional().default([]),
  linkedMaterialFamily: nullableTextSchema,
  linkedValidationGate: nullableTextSchema,
  referenceId: nullableTextSchema,
  sourceType: z
    .enum(referenceSourceTypeValues)
    .nullable()
    .optional()
    .default("not supplied"),
  title: nullableTextSchema,
  url: nullableTextSchema,
  verificationStatus: z
    .enum(referenceVerificationStatusValues)
    .nullable()
    .optional()
    .default("not supplied"),
  year: nullableTextSchema,
});

export const referencePayloadSchema = z
  .union([
    z.array(referenceEntrySchema),
    z.object({ referenceEntries: z.array(referenceEntrySchema) }),
  ])
  .transform((payload) =>
    Array.isArray(payload) ? payload : payload.referenceEntries,
  );

export type ReferenceEntry = z.infer<typeof referenceEntrySchema>;

export type ReferenceValidationResult =
  | {
      entries: ReferenceEntry[];
      ok: true;
    }
  | {
      error: string;
      ok: false;
    };

export interface EvidenceReferenceLink {
  evidenceId: string;
  evidenceTitle: string;
  referenceId: string;
  referenceTitle: string;
}

export interface ProvenanceSummary {
  conflictingOrRejectedReferences: string[];
  gatesWithLinkedReferences: string[];
  gatesWithoutLinkedReferences: string[];
  importedReferenceCount: number;
  materialsWithLinkedReferences: string[];
  referenceCountLinkedToEvidenceEntries: number;
  referencesNeedingReview: string[];
}

const GATE_LABELS: Record<Exclude<ReferenceFilter, "All" | "Comparator controls" | "Needs review" | "Conflicting / rejected">, string> = {
  "Checkpoint 1 / Assembly": "Gate 1: Physicochemical assembly identity",
  "Checkpoint 2 / Gate trigger": "Gate 2: Gate stability and trigger fidelity",
  "Checkpoint 3 / Core degradation": "Gate 3: Core degradation and product identity",
  "Checkpoint 4 / Biological interface": "Gate 4: Biological interface and cellular handling",
  "Checkpoint 5 / Material fate": "Gate 5: Fluxus mass-balance recovery",
};

export function validateReferenceJson(
  input: string,
): ReferenceValidationResult {
  let parsed: unknown;

  try {
    parsed = JSON.parse(input);
  } catch {
    return {
      ok: false,
      error: "Invalid reference JSON. Check brackets, commas, and quotation marks.",
    };
  }

  const result = referencePayloadSchema.safeParse(parsed);

  if (!result.success) {
    return {
      ok: false,
      error: result.error.issues
        .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
        .join("; "),
    };
  }

  return {
    ok: true,
    entries: result.data,
  };
}

export function exportReferencesJson(entries: ReferenceEntry[]): string {
  return JSON.stringify({ referenceEntries: entries }, null, 2);
}

export function clearImportedReferences(): ReferenceEntry[] {
  return [];
}

export function getBlankReferenceExampleJson(): string {
  return JSON.stringify(
    {
      referenceEntries: [
        {
          authorsOrOrganization:
            "placeholder only - not a real reference - no evidence supplied - not validation",
          citationText:
            "placeholder only - not a real reference - no evidence supplied - not validation",
          doi: "not supplied",
          limitationsNotes:
            "placeholder only - not a real reference - no evidence supplied - not validation",
          linkedComparatorControl: "not supplied",
          linkedEvidenceIds: [],
          linkedMaterialFamily: "not supplied",
          linkedValidationGate: "not supplied",
          referenceId:
            "placeholder only - not a real reference - no evidence supplied - not validation",
          sourceType: "educational placeholder",
          title: "Blank example schema only - not a real reference",
          url: "not supplied",
          verificationStatus: "not supplied",
          year: "not supplied",
        },
      ],
    },
    null,
    2,
  );
}

export function formatReferenceValue(value: string | null): string {
  if (value === null || value.trim() === "") {
    return "not supplied";
  }

  return value;
}

export function getReferenceIds(entry: ReferenceEntry): string[] {
  return (entry.linkedEvidenceIds ?? []).filter(
    (evidenceId) => evidenceId.trim() !== "",
  );
}

export function formatReferenceVerificationStatus(
  status: ReferenceEntry["verificationStatus"],
): string {
  const value = formatReferenceValue(status);

  return value === "not supplied" ? "User-supplied / unverified" : value;
}

export function getEvidenceReferenceLinks(
  evidenceEntries: ImportedEvidenceEntry[],
  referenceEntries: ReferenceEntry[],
): EvidenceReferenceLink[] {
  const referencesById = new Map(
    referenceEntries.map((entry) => [
      formatReferenceValue(entry.referenceId),
      entry,
    ]),
  );
  const links: EvidenceReferenceLink[] = [];

  for (const evidence of evidenceEntries) {
    const evidenceId = formatEvidenceValue(evidence.evidenceId);
    const sourceReferenceId = formatEvidenceValue(
      evidence.sourceCitationPlaceholder,
    );
    const explicitReference = referencesById.get(sourceReferenceId);

    if (explicitReference !== undefined) {
      links.push(toEvidenceReferenceLink(evidence, explicitReference));
      continue;
    }

    for (const reference of referenceEntries) {
      if (getReferenceIds(reference).includes(evidenceId)) {
        links.push(toEvidenceReferenceLink(evidence, reference));
      }
    }
  }

  return links;
}

export function getLinkedReferenceLabel(
  evidence: ImportedEvidenceEntry,
  referenceEntries: ReferenceEntry[],
): string {
  const links = getEvidenceReferenceLinks([evidence], referenceEntries);

  return links.length > 0
    ? links
        .map((link) => `${link.referenceId}: ${link.referenceTitle}`)
        .join("; ")
    : "No linked reference";
}

export function getProvenanceSummary(
  referenceEntries: ReferenceEntry[],
  evidenceEntries: ImportedEvidenceEntry[] = [],
): ProvenanceSummary {
  const links = getEvidenceReferenceLinks(evidenceEntries, referenceEntries);
  const linkedReferenceIds = new Set(links.map((link) => link.referenceId));
  const gateNames = getVimanaHarness().gates.map((gate) => gate.name);
  const gatesWithReferences = new Set(
    referenceEntries
      .map((entry) => formatReferenceValue(entry.linkedValidationGate))
      .filter((gateName) => gateNames.includes(gateName)),
  );
  const materials = Array.from(
    new Set(
      referenceEntries
        .map((entry) => formatReferenceValue(entry.linkedMaterialFamily))
        .filter((material) => material !== "not supplied"),
    ),
  );

  return {
    importedReferenceCount: referenceEntries.length,
    referenceCountLinkedToEvidenceEntries: linkedReferenceIds.size,
    gatesWithLinkedReferences: gateNames.filter((gateName) =>
      gatesWithReferences.has(gateName),
    ),
    gatesWithoutLinkedReferences: gateNames.filter(
      (gateName) => !gatesWithReferences.has(gateName),
    ),
    materialsWithLinkedReferences: materials,
    referencesNeedingReview: referenceEntries
      .filter((entry) =>
        ["not supplied", "needs review", "user-supplied / unverified"].includes(
          formatReferenceValue(entry.verificationStatus),
        ),
      )
      .map((entry) => formatReferenceValue(entry.referenceId)),
    conflictingOrRejectedReferences: referenceEntries
      .filter((entry) =>
        ["conflicting", "rejected"].includes(
          formatReferenceValue(entry.verificationStatus),
        ),
      )
      .map((entry) => formatReferenceValue(entry.referenceId)),
  };
}

export function filterReferenceEntries(
  entries: ReferenceEntry[],
  filter: ReferenceFilter,
): ReferenceEntry[] {
  if (filter === "All") {
    return entries;
  }

  if (filter === "Comparator controls") {
    return entries.filter(
      (entry) =>
        formatReferenceValue(entry.linkedComparatorControl) !== "not supplied",
    );
  }

  if (filter === "Needs review") {
    return entries.filter((entry) =>
      ["not supplied", "needs review", "user-supplied / unverified"].includes(
        formatReferenceValue(entry.verificationStatus),
      ),
    );
  }

  if (filter === "Conflicting / rejected") {
    return entries.filter((entry) =>
      ["conflicting", "rejected"].includes(
        formatReferenceValue(entry.verificationStatus),
      ),
    );
  }

  return entries.filter(
    (entry) =>
      formatReferenceValue(entry.linkedValidationGate) === GATE_LABELS[filter],
  );
}

export function getReferenceRegistrySearchText(): string {
  return [
    "Reference Registry / Provenance",
    "The reference registry stores source metadata for future evidence review. References are not evidence by themselves and do not validate any material, checkpoint, or candidate.",
    "References and citations require human review. Do not treat a source link, DOI, or uploaded note as validated evidence without checking methodology, relevance, and controls.",
    "placeholder only",
    "not a real reference",
    "no evidence supplied",
    "not validation",
    ...referenceSourceTypeValues,
    ...referenceVerificationStatusValues,
    ...referenceFilterOptions,
  ].join(" ");
}

function toEvidenceReferenceLink(
  evidence: ImportedEvidenceEntry,
  reference: ReferenceEntry,
): EvidenceReferenceLink {
  return {
    evidenceId: formatEvidenceValue(evidence.evidenceId),
    evidenceTitle: formatEvidenceValue(evidence.title),
    referenceId: formatReferenceValue(reference.referenceId),
    referenceTitle: formatReferenceValue(reference.title),
  };
}
