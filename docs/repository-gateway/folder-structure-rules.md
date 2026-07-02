# Folder Structure Rules

Defines the official repository folder structure for all MOSS documents stored via the Repository Gateway.

## Base Path

```
storage/repository/physical-risk/moss/
```

All approved MOSS documents are stored under this base path. No other storage location is considered the official repository.

## Full Folder Template

```
storage/repository/physical-risk/moss/
  modules/
    [module-code]/
      [sub-module-code]/
        [chapter-code]/
          [document-type]/
            v[version-number]/
              [document-file]
              metadata.json
```

## Segment Definitions

| Segment | Description | Example |
|---------|-------------|---------|
| `module-code` | Top-level MOSS module identifier | `MOSS-CAT` |
| `sub-module-code` | Sub-module or section number | `901` |
| `chapter-code` | Chapter or topic within the sub-module | `revenue-generation-mvp` |
| `document-type` | Type of document being stored | `specification`, `policy`, `procedure`, `template`, `report` |
| `version-number` | Semantic version string | `v1.0`, `v1.1`, `v2.0` |

## Example Path

```
storage/repository/physical-risk/moss/modules/MOSS-CAT/901/revenue-generation-mvp/specification/v1.0/
  specification-document.md
  metadata.json
```

## Rules

1. **All path segments must use lowercase kebab-case** — no spaces, no uppercase, no underscores.
2. **Module codes are uppercase** — e.g., `MOSS-CAT`, `MOSS-FRA`, `MOSS-OPS`.
3. **Each version lives in its own folder** — `v1.0/`, `v1.1/`, `v2.0/` are separate directories.
4. **Every versioned folder must contain a `metadata.json` file** alongside the document file.
5. **Approved versions are immutable** — an approved version folder must never be modified after approval.
6. **Draft documents must not be stored in the official path** — they belong in a staging or local area only.
7. **The folder path must exactly match the metadata fields** — `moduleCode`, `subModuleCode`, `chapterCode`, `documentType`, and `version` collectively generate the path.

## Document Types

| Code | Description |
|------|-------------|
| `specification` | Technical or functional specification |
| `policy` | Governance or compliance policy document |
| `procedure` | Step-by-step operational procedure |
| `template` | Reusable document template |
| `report` | Formal deliverable or assessment report |
| `guide` | Reference or user guide |
| `framework` | Strategic or structural framework document |
