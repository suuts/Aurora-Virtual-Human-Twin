import { z } from "zod";

export const compoundParameterProvenanceValues = [
  "user-supplied / unverified",
  "literature-derived / needs review",
  "estimated / educational only",
  "not supplied",
] as const;

export const compoundVerificationStatusValues = [
  "not supplied",
  "user-supplied / unverified",
  "needs review",
  "reviewed",
  "rejected",
] as const;

export type CompoundParameterProvenance =
  (typeof compoundParameterProvenanceValues)[number];
export type CompoundVerificationStatus =
  (typeof compoundVerificationStatusValues)[number];
export type CompoundParameterValue = number | "not supplied" | null;

export interface CompoundRegistryExternalIds {
  casNumber: string | null;
  chemblId: string | null;
  drugbankId: string | null;
  pubchemCid: string | null;
  unii: string | null;
}

export interface CompoundRegistryRouteSupport {
  IV: boolean | null;
  oral: boolean | null;
  other: string | null;
}

export interface CompoundEducationalModelParameters {
  absorptionRate: CompoundParameterValue;
  bioavailability: CompoundParameterValue;
  clearance: CompoundParameterValue;
  fractionUnbound: CompoundParameterValue;
  halfLife: CompoundParameterValue;
  logP: CompoundParameterValue;
  molecularWeight: CompoundParameterValue;
  notes: string | null;
  pKa: CompoundParameterValue;
  volumeOfDistribution: CompoundParameterValue;
}

export interface CompoundRegistryEntry {
  aliases: string[];
  compoundClass: string | null;
  compoundId: string;
  displayName: string;
  educationalModelParameters: CompoundEducationalModelParameters;
  externalIds: CompoundRegistryExternalIds;
  limitations: string | null;
  linkedEvidence: string[];
  linkedReferences: string[];
  parameterProvenance: CompoundParameterProvenance;
  routeSupport: CompoundRegistryRouteSupport;
  verificationStatus: CompoundVerificationStatus;
}

export interface CompoundRegistryReadiness {
  externalIdsOnly: boolean;
  missingRequiredParameters: string[];
  suppliedParameterCount: number;
  canAttemptEducationalSimulation: boolean;
  message: string;
}

export interface CompoundRegistrySummary {
  compoundsMissingRequiredParameters: number;
  compoundsNeedingReview: number;
  compoundsReadyForEducationalSimulation: number;
  compoundsRejected: number;
  compoundsWithExternalIdentifiersOnly: number;
  totalImportedCompounds: number;
}

export type CompoundRegistryJsonValidationResult =
  | {
      entries: CompoundRegistryEntry[];
      ok: true;
    }
  | {
      error: string;
      ok: false;
    };

export const COMPOUND_REGISTRY_EXPLANATION =
  "The compound registry stores user-supplied compound metadata and optional educational model parameters. It does not fetch external databases and does not validate pharmacokinetic behavior.";

export const FUTURE_COMPOUND_ADAPTER_NOTE =
  "Future database adapters may support PubChem, ChEMBL, DrugBank, or openFDA-style imports only where licensing, attribution, API access, and scientific-use boundaries are clear.";

export const DRUGBANK_COMPOUND_CAUTION =
  "DrugBank data and API access may require licensing and credentials. Do not embed DrugBank data or keys in the public frontend.";

export const INSUFFICIENT_COMPOUND_PARAMETERS_MESSAGE =
  "Insufficient educational parameters supplied. This compound cannot be simulated yet.";

export const EXTERNAL_IDS_ONLY_MESSAGE =
  "External identifiers are metadata only. No model parameters have been supplied.";

export const COMPOUND_METADATA_NOT_VALIDATION_MESSAGE =
  "Compound metadata is not validation. External database IDs are identifiers only, not evidence.";

export const requiredEducationalSimulationParameterKeys = [
  "clearance",
  "volumeOfDistribution",
  "absorptionRate",
  "bioavailability",
] as const;

export type RequiredEducationalSimulationParameterKey =
  (typeof requiredEducationalSimulationParameterKeys)[number];

const parameterValueSchema = z.union([
  z.number(),
  z.literal("not supplied"),
  z.null(),
]);

export const compoundRegistryExternalIdsSchema: z.ZodType<CompoundRegistryExternalIds> =
  z.object({
    casNumber: z.string().nullable().default(null),
    chemblId: z.string().nullable().default(null),
    drugbankId: z.string().nullable().default(null),
    pubchemCid: z.string().nullable().default(null),
    unii: z.string().nullable().default(null),
  });

export const compoundRegistryRouteSupportSchema: z.ZodType<CompoundRegistryRouteSupport> =
  z.object({
    IV: z.boolean().nullable().default(null),
    oral: z.boolean().nullable().default(null),
    other: z.string().nullable().default(null),
  });

export const compoundEducationalModelParametersSchema: z.ZodType<CompoundEducationalModelParameters> =
  z.object({
    absorptionRate: parameterValueSchema.default("not supplied"),
    bioavailability: parameterValueSchema.default("not supplied"),
    clearance: parameterValueSchema.default("not supplied"),
    fractionUnbound: parameterValueSchema.default("not supplied"),
    halfLife: parameterValueSchema.default("not supplied"),
    logP: parameterValueSchema.default("not supplied"),
    molecularWeight: parameterValueSchema.default("not supplied"),
    notes: z.string().nullable().default(null),
    pKa: parameterValueSchema.default("not supplied"),
    volumeOfDistribution: parameterValueSchema.default("not supplied"),
  });

export const compoundRegistryEntrySchema: z.ZodType<CompoundRegistryEntry> =
  z.object({
    aliases: z.array(z.string()).optional().default([]),
    compoundClass: z.string().nullable().default(null),
    compoundId: z.string().min(1),
    displayName: z.string().min(1),
    educationalModelParameters: compoundEducationalModelParametersSchema
      .optional()
      .default(getEmptyEducationalModelParameters()),
    externalIds: compoundRegistryExternalIdsSchema
      .optional()
      .default(getEmptyExternalIds()),
    limitations: z.string().nullable().default(null),
    linkedEvidence: z.array(z.string()).optional().default([]),
    linkedReferences: z.array(z.string()).optional().default([]),
    parameterProvenance: z
      .enum(compoundParameterProvenanceValues)
      .optional()
      .default("not supplied"),
    routeSupport: compoundRegistryRouteSupportSchema
      .optional()
      .default(getEmptyRouteSupport()),
    verificationStatus: z
      .enum(compoundVerificationStatusValues)
      .optional()
      .default("user-supplied / unverified"),
  });

export const compoundRegistryJsonSchema = z.union([
  compoundRegistryEntrySchema,
  z.array(compoundRegistryEntrySchema),
  z.object({
    compounds: z.array(compoundRegistryEntrySchema),
  }),
]);

export const blankCompoundRegistryExample: CompoundRegistryEntry = {
  aliases: [],
  compoundClass: null,
  compoundId: "placeholder-compound-id",
  displayName: "Placeholder only - not a real compound record",
  educationalModelParameters: getEmptyEducationalModelParameters(),
  externalIds: getEmptyExternalIds(),
  limitations:
    "placeholder only; not a real compound record; no parameters supplied; not validated; not dosing guidance; not clinical evidence",
  linkedEvidence: [],
  linkedReferences: [],
  parameterProvenance: "not supplied",
  routeSupport: getEmptyRouteSupport(),
  verificationStatus: "not supplied",
};

export function getBlankCompoundRegistryExampleJson(): string {
  return JSON.stringify(
    {
      note:
        "placeholder only; not a real compound record; no parameters supplied; not validated; not dosing guidance; not clinical evidence",
      compounds: [blankCompoundRegistryExample],
    },
    null,
    2,
  );
}

export function validateCompoundRegistryJson(
  input: string,
): CompoundRegistryJsonValidationResult {
  let parsed: unknown;

  try {
    parsed = JSON.parse(input);
  } catch {
    return {
      ok: false,
      error:
        "Invalid compound registry JSON. Check brackets, commas, and quotation marks.",
    };
  }

  const result = compoundRegistryJsonSchema.safeParse(parsed);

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
    entries: normalizeCompoundRegistryInput(result.data),
  };
}

export function exportCompoundRegistryJson(
  entries: CompoundRegistryEntry[],
): string {
  return JSON.stringify(
    {
      note:
        "User-supplied compound registry metadata only. This export is not evidence, validation, dosing guidance, or a database fetch.",
      compounds: entries,
      summary: getCompoundRegistrySummary(entries),
    },
    null,
    2,
  );
}

export function getCompoundReadiness(
  entry: CompoundRegistryEntry,
): CompoundRegistryReadiness {
  const suppliedParameterCount = countSuppliedParameters(
    entry.educationalModelParameters,
  );
  const missingRequiredParameters = requiredEducationalSimulationParameterKeys
    .filter(
      (key) => !isSuppliedParameter(entry.educationalModelParameters[key]),
    )
    .map(formatParameterLabel);
  const externalIdsOnly =
    hasAnyExternalIdentifier(entry.externalIds) && suppliedParameterCount === 0;
  const canAttemptEducationalSimulation =
    missingRequiredParameters.length === 0 &&
    entry.verificationStatus !== "rejected";

  return {
    suppliedParameterCount,
    missingRequiredParameters,
    externalIdsOnly,
    canAttemptEducationalSimulation,
    message: externalIdsOnly
      ? EXTERNAL_IDS_ONLY_MESSAGE
      : canAttemptEducationalSimulation
        ? "Required educational parameters are supplied for a future adapter review. This does not validate simulation behavior."
        : INSUFFICIENT_COMPOUND_PARAMETERS_MESSAGE,
  };
}

export function getCompoundRegistrySummary(
  entries: CompoundRegistryEntry[],
): CompoundRegistrySummary {
  const readiness = entries.map(getCompoundReadiness);

  return {
    totalImportedCompounds: entries.length,
    compoundsReadyForEducationalSimulation: readiness.filter(
      (item) => item.canAttemptEducationalSimulation,
    ).length,
    compoundsMissingRequiredParameters: readiness.filter(
      (item) => !item.canAttemptEducationalSimulation,
    ).length,
    compoundsWithExternalIdentifiersOnly: readiness.filter(
      (item) => item.externalIdsOnly,
    ).length,
    compoundsNeedingReview: entries.filter(
      (entry) =>
        entry.verificationStatus === "needs review" ||
        entry.verificationStatus === "user-supplied / unverified" ||
        entry.parameterProvenance === "user-supplied / unverified" ||
        entry.parameterProvenance === "literature-derived / needs review",
    ).length,
    compoundsRejected: entries.filter(
      (entry) => entry.verificationStatus === "rejected",
    ).length,
  };
}

export function getCompoundRegistrySearchText(
  entries: CompoundRegistryEntry[] = [],
): string {
  return [
    "Compound Registry / Data Adapter",
    COMPOUND_REGISTRY_EXPLANATION,
    FUTURE_COMPOUND_ADAPTER_NOTE,
    DRUGBANK_COMPOUND_CAUTION,
    COMPOUND_METADATA_NOT_VALIDATION_MESSAGE,
    "does not fetch external databases",
    "no API keys",
    "no remote data",
    "no fake compound parameters",
    "placeholder only not a real compound record no parameters supplied not validated not dosing guidance not clinical evidence",
    ...entries.flatMap((entry) => [
      entry.compoundId,
      entry.displayName,
      entry.parameterProvenance,
      entry.verificationStatus,
      ...entry.aliases,
      ...Object.values(entry.externalIds).filter(
        (value): value is string => value !== null,
      ),
      entry.limitations ?? "",
      getCompoundReadiness(entry).message,
    ]),
  ].join(" ");
}

export function compoundRegistryDoesNotFetchExternalApis(): true {
  return true;
}

export function getEmptyExternalIds(): CompoundRegistryExternalIds {
  return {
    casNumber: null,
    chemblId: null,
    drugbankId: null,
    pubchemCid: null,
    unii: null,
  };
}

export function getEmptyRouteSupport(): CompoundRegistryRouteSupport {
  return {
    IV: null,
    oral: null,
    other: null,
  };
}

export function getEmptyEducationalModelParameters(): CompoundEducationalModelParameters {
  return {
    absorptionRate: "not supplied",
    bioavailability: "not supplied",
    clearance: "not supplied",
    fractionUnbound: "not supplied",
    halfLife: "not supplied",
    logP: "not supplied",
    molecularWeight: "not supplied",
    notes: null,
    pKa: "not supplied",
    volumeOfDistribution: "not supplied",
  };
}

function normalizeCompoundRegistryInput(
  input:
    | CompoundRegistryEntry
    | CompoundRegistryEntry[]
    | { compounds: CompoundRegistryEntry[] },
): CompoundRegistryEntry[] {
  if (Array.isArray(input)) {
    return input;
  }

  if ("compounds" in input) {
    return input.compounds;
  }

  return [input];
}

function countSuppliedParameters(
  parameters: CompoundEducationalModelParameters,
): number {
  return [
    parameters.absorptionRate,
    parameters.bioavailability,
    parameters.clearance,
    parameters.fractionUnbound,
    parameters.halfLife,
    parameters.logP,
    parameters.molecularWeight,
    parameters.pKa,
    parameters.volumeOfDistribution,
  ].filter(isSuppliedParameter).length;
}

function isSuppliedParameter(value: CompoundParameterValue): boolean {
  return typeof value === "number" && Number.isFinite(value);
}

function hasAnyExternalIdentifier(ids: CompoundRegistryExternalIds): boolean {
  return Object.values(ids).some(
    (value) => value !== null && value.trim().length > 0,
  );
}

function formatParameterLabel(
  key: RequiredEducationalSimulationParameterKey,
): string {
  switch (key) {
    case "absorptionRate":
      return "absorption rate";
    case "bioavailability":
      return "bioavailability";
    case "clearance":
      return "clearance";
    case "volumeOfDistribution":
      return "volume of distribution";
  }
}
