# Decisions Register

A register of key project decisions with rationale and dates.

## Repository Gateway v1

| ID | Date | Decision | Rationale | Impact |
|----|------|----------|-----------|--------|
| DEC-001 | 2026-07-02 | Repository Gateway v1 will be built before the Executive Diagnostic Engine | The repository is the knowledge foundation. The Diagnostic Engine depends on classified, versioned documents to function. Building the gateway first ensures all downstream modules have reliable input. | All other MOSS modules are blocked on Repository Gateway v1 completion. |
| DEC-002 | 2026-07-02 | Direct AI platform extraction (ChatGPT, Claude, Gemini API) will be deferred to a future version | v1 must deliver value quickly. API integrations with external AI platforms add complexity, authentication overhead, and cost. Manual paste/upload achieves the same outcome for MVP. | Users must manually copy content from AI tools into the gateway in v1. |
| DEC-003 | 2026-07-02 | Only approved documents will be stored in the official repository path | Storing drafts in the repository would pollute the knowledge base and create ambiguity in downstream modules. Approved-only storage enforces quality and intent. | Draft documents must remain in local or staging areas. The system must enforce this rule technically. |
| DEC-004 | 2026-07-02 | WordPress will not be used as the document repository | WordPress is a public-facing CMS optimised for SEO and lead capture. It is not suitable for structured, versioned document management. Custom MOSS components need a purpose-built repository. | WordPress and MOSS remain separate systems with a webhook bridge planned for Phase 4. |
| DEC-005 | 2026-07-02 | Custom MOSS components will be hosted separately from WordPress | Mixing the MOSS application with WordPress would create deployment and security risks. Separate hosting allows independent scaling, deployment, and security controls. | Requires separate VPS or hosting environment for MOSS API and Admin Web. |
