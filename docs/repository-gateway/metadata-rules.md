# Metadata Rules

Every document stored through the Repository Gateway must have a complete `metadata.json` file saved alongside it in the version folder. Incomplete metadata blocks approval and storage.

## Required Metadata Fields

| Field | Type | Description | Example |
|-------|------|-------------|---------|
| `documentTitle` | string | Full human-readable title of the document | `"Revenue Generation MVP Specification"` |
| `documentCode` | string | Unique document reference code | `"MOSS-CAT-901-SPEC-001"` |
| `projectName` | string | Project this document belongs to | `"MOSS Lean Revenue MVP"` |
| `clientName` | string | Client name (use `"MOSS Internal"` for internal documents) | `"MOSS Internal"` |
| `moduleCode` | string | Top-level module code — used in folder path | `"MOSS-CAT"` |
| `moduleName` | string | Full module name | `"MOSS Categorisation Module"` |
| `subModuleCode` | string | Sub-module number or code — used in folder path | `"901"` |
| `subModuleName` | string | Sub-module full name | `"Revenue Generation"` |
| `chapterCode` | string | Chapter or topic code — used in folder path | `"revenue-generation-mvp"` |
| `chapterName` | string | Chapter full name | `"Revenue Generation MVP"` |
| `documentType` | string | Document type — used in folder path | `"specification"` |
| `version` | string | Semantic version string — used in folder path | `"v1.0"` |
| `status` | string | Current document status | `"approved"` |
| `sourcePlatform` | string | Where the content was originally generated or drafted | `"ChatGPT"`, `"Claude"`, `"Gemini"`, `"Manual"` |
| `createdBy` | string | Name or identifier of the person who created/submitted | `"John Smith"` |
| `approvedBy` | string | Name of the person who approved the document | `"Jane Doe"` |
| `dateCreated` | string (ISO 8601) | Date the document was first created | `"2026-07-02"` |
| `dateApproved` | string (ISO 8601) | Date the document was approved | `"2026-07-02"` |
| `tags` | array of strings | Searchable topic tags | `["revenue", "specification", "mvp"]` |
| `summary` | string | One to three sentence summary of document purpose | `"Defines the MVP scope for..."` |
| `storagePath` | string | Full resolved repository path where the document is stored | `"storage/repository/physical-risk/moss/modules/MOSS-CAT/901/revenue-generation-mvp/specification/v1.0/"` |

## Example metadata.json

```json
{
  "documentTitle": "Revenue Generation MVP Specification",
  "documentCode": "MOSS-CAT-901-SPEC-001",
  "projectName": "MOSS Lean Revenue MVP",
  "clientName": "MOSS Internal",
  "moduleCode": "MOSS-CAT",
  "moduleName": "MOSS Categorisation Module",
  "subModuleCode": "901",
  "subModuleName": "Revenue Generation",
  "chapterCode": "revenue-generation-mvp",
  "chapterName": "Revenue Generation MVP",
  "documentType": "specification",
  "version": "v1.0",
  "status": "approved",
  "sourcePlatform": "ChatGPT",
  "createdBy": "John Smith",
  "approvedBy": "Jane Doe",
  "dateCreated": "2026-07-02",
  "dateApproved": "2026-07-02",
  "tags": ["revenue", "specification", "mvp", "moss-cat"],
  "summary": "Defines the MVP scope for the MOSS Revenue Generation sub-module, including deliverables, exclusions, and phasing.",
  "storagePath": "storage/repository/physical-risk/moss/modules/MOSS-CAT/901/revenue-generation-mvp/specification/v1.0/"
}
```

## Rules

1. **All required fields must be populated** before a document can be marked as `approved`.
2. **`storagePath` is system-generated** from the combination of `moduleCode`, `subModuleCode`, `chapterCode`, `documentType`, and `version` — it must not be manually edited.
3. **`status` must be `approved`** for the document to be stored in the official repository path.
4. **`dateApproved` and `approvedBy` must be set** at the time of approval — they cannot be back-dated after storage.
5. **`sourcePlatform` must be declared** to maintain provenance of all content in the repository.
6. **`documentCode` must be unique** across the repository — duplicates are rejected.
