# Risk Register

A register of project risks with likelihood, impact, and mitigation strategies.

**Likelihood:** Low | Medium | High  
**Impact:** Low | Medium | High | Critical

## Repository Gateway v1

| ID | Risk | Likelihood | Impact | Mitigation | Owner |
|----|------|------------|--------|------------|-------|
| RSK-001 | Draft documents are accidentally stored in the official repository path | Medium | High | The system must enforce the approved-only rule technically — block writes to the official path if status is not `approved`. Validate at the API layer before any file write. | Development |
| RSK-002 | An approved version is overwritten after storage | Low | Critical | Implement folder immutability check before every write. If a version folder already exists and contains an approved `metadata.json`, reject the write and require a new version number. | Development |
| RSK-003 | Metadata is incomplete or inconsistent, leading to incorrect folder paths | Medium | High | Validate all required metadata fields before approval is permitted. Generate `storagePath` programmatically from metadata — never allow manual path entry. | Development |
| RSK-004 | Document content quality is poor because human review was skipped | Medium | High | Document and enforce the external review step in the approval workflow. The system cannot detect content quality — process discipline is the control. | Operations |
| RSK-005 | `documentCode` uniqueness is not enforced, causing reference collisions | Medium | Medium | Check for duplicate `documentCode` values before accepting a new submission. Return a clear error if a duplicate is detected. | Development |
| RSK-006 | Storage path grows unmanageable as module count increases | Low | Medium | The folder structure template is designed to be hierarchical and scalable. Regular repository audits should be scheduled as content volume grows. | Operations |
| RSK-007 | WordPress integration scope creeps into Phase 1 | Medium | Medium | Strictly enforce phase boundaries. WordPress integration is Phase 4. Any WordPress-related requests during Phase 1 are deferred and logged in the decisions register. | Project |
| RSK-008 | AI platform content provenance is lost or misrecorded | Medium | Medium | `sourcePlatform` is a required metadata field. Users must declare the origin of all content. The system rejects documents where `sourcePlatform` is empty. | Development / Operations |
| RSK-009 | Local file system storage is lost due to server failure | Medium | Critical | Implement regular automated backups of the `storage/repository/` path. Document the backup strategy in `deployment/backups/README.md`. Plan for cloud storage migration in a future phase. | Infrastructure |
| RSK-010 | Scope creep delays Repository Gateway v1 delivery | High | High | Strictly enforce the MVP boundary defined in `docs/repository-gateway/README.md`. Any feature not listed under "Included in v1" is deferred. All feature requests are logged and reviewed against the Buy Before Build principle. | Project |
