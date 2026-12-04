# Core database architecture (Point 05)

Application-owned columns use camelCase; quoted PostgreSQL identifiers are required for mixed-case names. All new tables have createdAt and automatically maintained updatedAt. Existing profiles/auth/admin tables are unchanged.

## Tables
- eventCategories: 13 current UI event categories, public active catalog.
- templates: 9 existing UI templates, event relation, styles, tier, theme, image and sample content.
- invitations: owner, template/event composite FK, title, versioned JSON content compatible with InvitationDraft, optional structured event time, status. Owners can create/read/update drafts only.
- invitationLinks: unique random slug, disabled by default, expiry and separate published snapshot. No anonymous access or client writes until publishing RPC is implemented.
- guests: private contact list, invitation FK and party size.
- rsvpResponses: one response per guest, composite FK prevents crossing invitation ownership.
- orders/payments: minor currency units, unique provider identifiers; read-only owner access, no client payment writes. Payments integration deferred.

## Security
RLS on every table; catalog active-only, owner isolation elsewhere. No anonymous access to invitations, links, guests, RSVP or payments. No user writes to published status, share tokens, timestamps, orders or payment status. Future publishing must validate a sanitized public snapshot and use a narrow server endpoint; no public listing. Future guest/RSVP writes require explicit validation, rate limits and owner or token authorization. Future payments require verified provider webhooks and idempotency. Free/Premium labels are catalog metadata, not payment enforcement.

## Next milestone
Point 06 connects current sessionStorage editor to authenticated invitations CRUD; browser-local data is not migrated by this schema change. Point 07 implements public link resolution and publishing. Existing static catalog remains UI source until catalog integration. Delete/archive behavior must be designed before granting mutations. No new service keys or paid service required.
