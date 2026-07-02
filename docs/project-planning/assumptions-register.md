# Assumptions Register

A register of project assumptions, their current validation status, and any notes.

**Status values:** `Assumed` | `Validated` | `Invalidated` | `Under Review`

## Repository Gateway v1

| ID | Assumption | Status | Notes | Validation Date |
|----|------------|--------|-------|-----------------|
| ASM-001 | Users will have document content ready from ChatGPT, Claude, Gemini, or manual drafting before entering the Repository Gateway | Assumed | v1 does not extract content from AI platforms directly. This assumes users manage content creation externally. | — |
| ASM-002 | A single approver per document is sufficient for v1 | Assumed | Multi-approver workflows add complexity. A single designated approver per document is assumed adequate for the initial build. | — |
| ASM-003 | The file system is a sufficient storage backend for v1 | Assumed | A database-backed document store may be needed in future. For v1, structured folder paths with metadata.json files are assumed sufficient. | — |
| ASM-004 | Document content will primarily be in Markdown or plain text format in v1 | Assumed | PDF and DOCX support may be needed later. Markdown and plain text are assumed as the primary formats for the first build. | — |
| ASM-005 | The metadata field set defined in metadata-rules.md covers all classification needs for v1 | Assumed | Additional fields may be discovered during build. The 21-field set is assumed sufficient for initial document classification and retrieval. | — |
| ASM-006 | WordPress will remain on its existing hosting and infrastructure | Assumed | No WordPress migration is planned. MOSS integration with WordPress is webhook-based and does not require co-location. | — |
| ASM-007 | Zoho CRM is the target CRM platform and will not change before Phase 4 | Assumed | CRM selection is assumed stable. If the CRM changes before Phase 4, the integration module design will need to be revised. | — |
| ASM-008 | The admin user performing document approvals will manually verify content accuracy before approving | Assumed | The system does not perform content validation — it enforces metadata completeness and status rules only. Human review is assumed to occur outside the system. | — |
| ASM-009 | Version history must be permanently retained — no version deletion will be required | Assumed | Regulatory and audit requirements for physical risk consultancy may mandate retention. Deletion capability is excluded from v1 on this assumption. | — |
| ASM-010 | The storage/repository/ path is local to the MOSS server in v1 | Assumed | Cloud storage (S3, Azure Blob) may be introduced later. v1 assumes local or VPS-attached file storage. | — |
