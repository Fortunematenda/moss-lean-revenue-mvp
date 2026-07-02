# Versioning Rules

Defines how MOSS repository documents are versioned, incremented, and protected from modification after approval.

## Version Format

All versions follow the pattern `vMAJOR.MINOR`:

| Version Range | Meaning |
|---------------|---------|
| `v0.1`, `v0.2`, `v0.3` | Draft — document is in progress, not yet approved |
| `v1.0` | First approved release |
| `v1.1`, `v1.2` | Minor approved update — content refined, structure unchanged |
| `v2.0` | Major approved revision — significant structural or content change |

No `PATCH` segment is used. Version granularity is `MAJOR.MINOR` only.

## Version Increment Rules

| Situation | Action |
|-----------|--------|
| First submission for review | Start at `v0.1` |
| Minor content revision before approval | Increment to `v0.2`, `v0.3`, etc. |
| First time document is approved | Promote to `v1.0` |
| Minor update to an approved document | Increment minor: `v1.0` → `v1.1` |
| Major revision requiring new approval | Increment major: `v1.x` → `v2.0` |

## Immutability Rule

**An approved version folder must never be modified after approval.**

Once a document is stored at a versioned path (e.g., `v1.0/`) with `status: approved`, that folder and its contents are treated as immutable. Any subsequent change requires creating a new version folder (e.g., `v1.1/`).

The system must enforce this by:
- Blocking writes to any folder containing an approved `metadata.json`
- Requiring a new version number whenever a new submission targets an existing approved path

## Draft Versioning

Draft versions (`v0.x`) must not be stored in the official repository path. They are held in a staging or local area. Only when the user promotes the draft to `approved` is it assigned a `v1.0` (or higher) folder in the official path.

## Version History

All prior approved versions are retained. Version folders are never deleted. This provides a full immutable history:

```
/specification/
  v1.0/    ← original approved version
  v1.1/    ← minor revision, both retained
  v2.0/    ← major revision, all three retained
```

## Example Progression

| Stage | Version | Status | Location |
|-------|---------|--------|----------|
| Initial draft | `v0.1` | `draft` | Local / staging only |
| Revised draft | `v0.2` | `draft` | Local / staging only |
| First approval | `v1.0` | `approved` | Official repository |
| Minor update approved | `v1.1` | `approved` | Official repository |
| Major revision approved | `v2.0` | `approved` | Official repository |
