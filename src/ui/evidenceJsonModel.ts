import { z } from "zod";
import { getVimanaHarness } from "./vimanaHarnessModel";

export const evidenceTypeValues = [
  "literature",
  "in vitro assay",
  "organ-on-chip",
  "ex vivo",
  "animal legacy data",
  "human microdose",
  "computational estimate",
  "unknown",
  "not supplied",
] as const;

export const evidenceStatusValues = [
  "not supplied",
  "pending",
  "weak",
  "moderate",
  "strong",
  "conflicting",
] as const;

const nullableTextSchema = z.string().nullable();
const evidenceTypeSchema = z.enum(evidenceTypeValues).nullable();
const evidenceStatusSchema = z.enum(evidenceStatusValues).nullable();

export const evidenceJsonEntrySchema = z.object({
  assayReadoutType: nullableTextSchema,
  evidenceId: nullableTextSchema,
  evidenceStatus: evidenceStatusSchema,
  evidenceType: evidenceTypeSchema,
  linkedComparatorControl: nullableTextSchema,
  linkedMaterialLedger: nullableTextSchema,
  linkedValidationGate: nullableTextSchema,
  limitations: nullableTextSchema,
  measuredEndpoint: nullableTextSchema,
  resultValue: nullableTextSchema,
  sourceCitationPlaceholder: nullableTextSchema,
  title: nullableTextSchema,
  uncertaintyConfidenceNote: nullableTextSchema,
  units: nullableTextSchema,
});

export const evidenceJsonPayloadSchema = z
  .union([
    z.array(evidenceJsonEntrySchema),
    z.object({ evidenceEntries: z.array(evidenceJsonEntrySchema) }),
  ])
  .transform((payload) =>
    Array.isArray(payload) ? payload : payload.evidenceEntries,
  );

export type ImportedEvidenceEntry = z.infer<typeof evidenceJsonEntrySchema>;

export interface EvidenceCoverageSummary {
  evidenceStatusesRepresented: string[];
  gatesWithImportedEvidence: string[];
  gatesWithoutImportedEvidence: string[];
  importedEntryCount: number;
}

export type EvidenceJsonValidationResult =
  | {
      entries: ImportedEvidenceEntry[];
      ok: true;
    }
  | {
      error: string;
      ok: false;
    };

export function validateEvidenceJson(input: string): EvidenceJsonValidationResult {
  let parsed: unknown;

  try {
    parsed = JSON.parse(input);
  } catch {
    return {
      ok: false,
      error: "Invalid JSON. Check brackets, commas, and quotation marks.",
    };
  }

  const result = evidenceJsonPayloadSchema.safeParse(parsed);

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

export function clearImportedEvidence(): ImportedEvidenceEntry[] {
  return [];
}

export function exportEvidenceJson(entries: ImportedEvidenceEntry[]): string {
  return JSON.stringify({ evidenceEntries: entries }, null, 2);
}

export function getExampleEvidenceSchemaJson(): string {
  return JSON.stringify(
    {
      evidenceEntries: [
        {
          assayReadoutType: "placeholder only - no experimental data supplied - not evidence",
          evidenceId: "placeholder only - no experimental data supplied - not evidence",
          evidenceStatus: "not supplied",
          evidenceType: "unknown",
          linkedComparatorControl: "not supplied",
          linkedMaterialLedger: "not supplied",
          linkedValidationGate: "not supplied",
          limitations: "placeholder only - no experimental data supplied - not evidence",
          measuredEndpoint: "not supplied",
          resultValue: "not supplied",
          sourceCitationPlaceholder:
            "placeholder only - no experimental data supplied - not evidence",
          title: "Example schema only - not evidence",
          uncertaintyConfidenceNote:
            "placeholder only - no experimental data supplied - not evidence",
          units: "not supplied",
        },
      ],
    },
    null,
    2,
  );
}

export function getEvidenceCoverageSummary(
  entries: ImportedEvidenceEntry[],
  gateNames: string[] = getVimanaHarness().gates.map((gate) => gate.name),
): EvidenceCoverageSummary {
  const gatesWithEvidence = new Set(
    entries
      .map((entry) => formatEvidenceValue(entry.linkedValidationGate))
      .filter((gateName) => gateNames.includes(gateName)),
  );
  const statusSet = new Set(
    entries.map((entry) => formatEvidenceStatus(entry.evidenceStatus)),
  );

  return {
    importedEntryCount: entries.length,
    gatesWithImportedEvidence: gateNames.filter((gateName) =>
      gatesWithEvidence.has(gateName),
    ),
    gatesWithoutImportedEvidence: gateNames.filter(
      (gateName) => !gatesWithEvidence.has(gateName),
    ),
    evidenceStatusesRepresented:
      statusSet.size > 0 ? Array.from(statusSet) : ["Not supplied"],
  };
}

export function formatEvidenceValue(value: string | null): string {
  if (value === null || value.trim() === "") {
    return "not supplied";
  }

  return value;
}

export function formatEvidenceStatus(
  value: ImportedEvidenceEntry["evidenceStatus"],
): string {
  const normalized = formatEvidenceValue(value);

  return normalized === "not supplied"
    ? "Not supplied"
    : `${normalized.slice(0, 1).toUpperCase()}${normalized.slice(1)}`;
}

export function getEvidenceJsonSearchText(): string {
  return [
    "Evidence JSON Import / Export",
    "Imported evidence is user-supplied and unverified. It does not automatically validate a material, gate, comparator, or Vimana candidate.",
    "placeholder only",
    "no experimental data supplied",
    "not evidence",
    ...evidenceTypeValues,
    ...evidenceStatusValues,
  ].join(" ");
}
