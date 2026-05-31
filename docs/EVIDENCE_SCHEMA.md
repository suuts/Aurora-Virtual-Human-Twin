# Evidence Schema

## Purpose

Aurora's evidence schema defines how future literature-derived or experimental evidence could be attached to validation gates, material ledgers, and comparator controls.

No evidence is supplied by default. Placeholder cards and example schemas are not evidence.

## Evidence Entry Fields

Evidence entries include:

- Evidence ID.
- Title.
- Evidence type.
- Linked validation gate.
- Linked material ledger.
- Linked comparator or control.
- Assay / readout type.
- Measured endpoint.
- Units.
- Result value.
- Uncertainty / confidence note.
- Source / citation placeholder.
- Limitations.
- Evidence status.

Allowed evidence statuses include not supplied, pending, weak, moderate, strong, and conflicting.

## Evidence JSON Import / Export Rules

Evidence JSON import/export is a structured planning workflow.

Imported evidence:

- Is user-supplied and unverified.
- May be incomplete.
- May be conflicting.
- May use null or "not supplied" fields where information is unavailable.
- Does not automatically validate any material, gate, comparator, or candidate.

Invalid JSON should be rejected gracefully without crashing the app.

Exported JSON is a planning artifact, not a validated evidence package.

## Evidence-to-Gate Review Workflow

The Evidence-to-Gate Review workflow groups imported evidence by Gen 7 validation gate.

For each gate, the workflow can show:

- Linked evidence entries.
- Evidence status summary.
- Missing evidence warning.
- Required evidence checklist.
- Reviewer notes.
- Suggested review status.

Suggested review statuses include:

- No evidence.
- Evidence incomplete.
- Evidence conflicting.
- Evidence ready for human review.

These review statuses do not set gate Pass, Warn, Fail, or Not evaluated values.

## User-Supplied / Unverified Labels

Imported evidence must remain labelled "User-supplied / unverified." This label is required because the app cannot determine whether an entry is traceable, controlled, reproducible, interpreted correctly, or sufficient.

Saved sessions and review bundles must also remain labelled as planning state only.

## Why Evidence Must Not Automatically Validate a Gate

Evidence must not automatically validate a gate because:

- Imported entries may be incomplete or incorrect.
- Source quality may be unknown.
- Assay conditions may not match the claim being tested.
- Controls may be missing.
- Comparator context may be missing.
- Evidence may conflict across sources.
- Human scientific review is required before changing validation status.

Gate statuses are manual user-selected planning choices. Evidence review can inform human discussion, but it must not substitute for validation.
