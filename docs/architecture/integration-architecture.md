# Integration Architecture

Documents how the MOSS system connects with external services, and when each integration is planned.

## Integration Principles

- MOSS is the integration hub — external systems push or pull through the MOSS API only
- WordPress remains read-only from MOSS's perspective in v1 — it sends webhooks; MOSS does not write back to it
- All integrations are gated by the Repository Gateway — no unclassified content enters downstream modules

## Integration Map

| Integration | Direction | Protocol | Phase | Status |
|-------------|-----------|----------|-------|--------|
| Repository file system | Internal read/write | File I/O | Phase 1 | Planned |
| WordPress → MOSS (lead capture webhook) | Inbound | HTTPS POST / webhook | Phase 4 | Deferred |
| MOSS → Zoho CRM (lead/opportunity sync) | Outbound | Zoho CRM REST API | Phase 4 | Deferred |
| Diagnostic Engine → Repository Gateway | Internal read | Internal service call | Phase 2 | Deferred |
| Report Generator → Repository Gateway | Internal read | Internal service call | Phase 3 | Deferred |

## Phase 1 — Repository Gateway (Active Planning)

The only integration active in Phase 1 is the internal file system write performed by the Repository Gateway.

```
Admin Web → MOSS API → Repository Gateway Module → storage/repository/
```

No external API calls are made in Phase 1. No packages are installed yet.

## Phase 4 — WordPress Integration (Deferred)

When implemented, WordPress will send a webhook to the MOSS API upon form submission (e.g., lead capture, contact inquiry).

```
WordPress (Gravity Forms / WooFunnels)
  └─► POST /api/webhooks/wordpress/lead
        └─► MOSS API validates webhook signature
              └─► Creates lead record
                    └─► Forwards to Zoho CRM
```

**Webhook security:** All WordPress webhook calls must include a shared secret in the request header. MOSS API rejects unsigned requests.

**WordPress does not act as the document repository.** It handles public pages, SEO, forms, and lead capture only.

## Phase 4 — Zoho CRM Integration (Deferred)

MOSS will push lead and opportunity data to Zoho CRM via the Zoho CRM REST API using OAuth 2.0 authentication.

```
MOSS API (CRM Integration Module)
  └─► POST https://www.zohoapis.com/crm/v6/Leads
        └─► Map MOSS lead fields → Zoho CRM lead fields
              └─► Handle duplicate detection
                    └─► Record sync event in MOSS audit log
```

Field mappings are documented in [../crm-integration/zoho-crm-mapping.md](../crm-integration/zoho-crm-mapping.md).

## Security Considerations

- All external integrations use HTTPS only
- Webhook endpoints validate a shared secret before processing
- Zoho CRM integration uses OAuth 2.0 — credentials stored in environment variables, never in code
- The MOSS API does not expose internal repository paths to external systems
