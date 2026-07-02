# Demo Reset Notes

These notes are for resetting the demo environment between runs. Read carefully before taking any action.

---

## IMPORTANT: What You Must Never Delete

| Path | Why |
|------|-----|
| `apps/` | Source code — all services, modules and tests |
| `storage/project-registry.json` | Project configuration — the gateway will fail without it |
| `docs/` | Documentation and demo pack |
| `.env` | Environment configuration |
| `package.json` | Workspace configuration |
| `node_modules/` | Dependencies |

**Do not run any `rm -rf`, `Remove-Item -Recurse`, or file deletion commands that include `apps/`, `docs/`, or `storage/project-registry.json`.**

---

## The Safest Reset Strategy — Use New Document Codes

The simplest and safest way to run a clean demo is to **change the document codes** in the payloads.

For example, for a second demo run, rename the codes to:
- `MOSS-DEMO2-SPEC-001`
- `MOSS-DEMO2-DEC-001`

This avoids all version conflicts and does not require deleting any files. Governance records (Master Document Index, Version Register, Audit Log) simply accumulate more entries, which can make for an even richer demo.

---

## Optional: Delete Only Demo-Generated Storage

If you want to fully reset the demo documents for a clean slate run, you may delete only the specific demo document folders and governance records. **Do this only in your local development environment.**

```powershell
# Remove demo document folders (storage/repository only — NOT source code)
Remove-Item -Recurse -Force "storage\repository\physical-risk\moss\technical-specifications\specification\MOSS-DEMO-SPEC-001" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "storage\repository\physical-risk\moss\decisions\decision-record\MOSS-DEMO-DEC-001" -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force "storage\repository\physical-risk\moss\technical-specifications\specification\MOSS-DEMO-DRAFT-001" -ErrorAction SilentlyContinue

# Remove governance files (they will be recreated on next submission)
Remove-Item -Force "storage\repository\physical-risk\moss\master-document-index\master-document-index.json" -ErrorAction SilentlyContinue
Remove-Item -Force "storage\repository\physical-risk\moss\master-document-index\master-document-index.md" -ErrorAction SilentlyContinue
Remove-Item -Force "storage\repository\physical-risk\moss\version-register\version-register.json" -ErrorAction SilentlyContinue
Remove-Item -Force "storage\repository\physical-risk\moss\version-register\version-register.md" -ErrorAction SilentlyContinue
Remove-Item -Force "storage\repository\physical-risk\moss\document-relationships\document-relationships.json" -ErrorAction SilentlyContinue
Remove-Item -Force "storage\repository\physical-risk\moss\document-relationships\document-relationships.md" -ErrorAction SilentlyContinue
Remove-Item -Force "storage\repository\physical-risk\moss\audit-log\audit-log.json" -ErrorAction SilentlyContinue
Remove-Item -Force "storage\repository\physical-risk\moss\audit-log\audit-log.md" -ErrorAction SilentlyContinue
```

After this cleanup, the smoke test can be run from Step 4 again with a completely clean state.

---

## Verify the Reset

```powershell
# Should show no MOSS-DEMO folders
Get-ChildItem -Path "storage\repository\physical-risk\moss" -Recurse -Directory | Where-Object { $_.Name -like "MOSS-DEMO*" }

# Should show empty or no governance files
Get-ChildItem -Path "storage\repository\physical-risk\moss\audit-log" -ErrorAction SilentlyContinue
```

---

## After Reset — Verify Tests Still Pass

The cleanup above only touches the `storage/repository/` directory. It does not affect source code or tests.

```powershell
npm test --workspace=apps/api
```

**Expected:** `442 passed, 442 total`

---

## Version Conflict During Demo

If you submit the same `documentCode` + `version` combination twice, you will receive:

```
HTTP 409 — Version conflict — folder already exists for this approved version
```

This is **expected and correct** behaviour. It demonstrates that approved versions are immutable. To proceed:

1. Increment the version in the payload (e.g. `v1.0` → `v1.1`), or
2. Use the reset commands above to delete the specific document folder, or
3. Use a new document code.
