# SEO, AEO, GEO & discovery release — 7 December 2026

## Baseline audit and decisions

- Critical: creation and legacy invitation routes lacked explicit noindex. Apply metadata and X-Robots-Tag protections to private flows; never put customer invitations or guest data in the sitemap. Authentication/RLS stay unchanged.
- High: the production sitemap had 15 URLs, no blog, only nine occasion pages, and no dedicated public template URLs. Add substantive content and active-catalog-driven sitemap entries; avoid near-duplicate design variants in the index.
- High: most pages inherited a generic social title/description/image. Centralize unique page metadata, canonical URLs, locale, Twitter cards and 1200×630 PNG social images. Keep public invitation sharing metadata separate.
- Medium: dead legacy redirects pointed to nonexistent stories/testimonial pages; remove them so missing pages return 404.
- Medium: public site lacked a dedicated about/contact/FAQ/how-to section and contextual guide links. Add real contact details already published on the site; no invented reviews, ownership, addresses or credentials.
- Medium: robots allowed all training crawlers by default. Allow ordinary search, OAI-SearchBot and PerplexityBot with private API exclusions; conservatively block GPTBot, ClaudeBot and Google-Extended pending explicit owner approval. Google-Extended also affects certain Gemini grounding uses; revisit this choice with the owner. Private HTML remains crawlable for noindex discovery; preview deployments receive noindex and disallow-all. Robots is not access control.
- Medium: all 69 built-in previews shared 12 visual families across the catalog. Index a stable representative per occasion/artwork/layout/palette. Search and saved links remain accessible. No database rows removed.
- Low: existing Google verification tag and consent-controlled GA4 integration are retained. Verification in the webmaster account, actual indexing and GA receipt still require owner access.
- Production canonical is https://www.createinvite.in (apex redirects there); use one canonical host, not a competing non-www canonical.

## Keyword mapping (India; intent, not fabricated volumes)

The following are relevant search phrases, not measured rankings. Monthly volumes, keyword difficulty and numeric competition are unavailable without verified keyword-tool access. Do not interpret these topics as an estimate of traffic.

| Page | Primary keyword | Secondary / long-tail | Intent | Qualitative priority / conversion |
|---|---|---|---|---|
| / | free digital invitation card maker India | online invitation maker; digital invitation website | transactional | high; start creation |
| /templates | online invitation card templates | invitation card maker online free; e-invitation | browse | high; select design |
| /occasions/wedding | digital wedding invitation card maker | Indian wedding invitation templates; shadi ka card online free | transactional | high; use design |
| /occasions/birthday | birthday invitation card maker | first birthday invitation; birthday invitation card kaise banaye | transactional | high; use design |
| /occasions/engagement | engagement invitation card | roka invitation maker | transactional | medium; use design |
| /occasions/haldi | haldi invitation card | haldi ceremony wording Hindi | transactional | medium; use design |
| /occasions/mehendi | mehndi invitation card | mehendi invitation wording | transactional | medium; use design |
| /occasions/sangeet | sangeet invitation card | music ceremony invitation | transactional | medium; use design |
| /occasions/reception | reception invitation card | wedding reception e-invite | transactional | medium; use design |
| /occasions/anniversary | anniversary invitation card | anniversary message examples | transactional | medium; use design |
| /occasions/baby-shower | baby shower invitation card | godh bharai invitation Hindi | transactional | medium; use design |
| /occasions/housewarming | Griha Pravesh invitation card | housewarming invitation in Hindi | transactional | high; use design |
| /occasions/festival | festival invitation card | puja invitation card | transactional | medium; use design |
| /occasions/party | party invitation maker | dinner invitation card | transactional | medium; use design |
| /occasions/other | special event invitation | mundan, naming ceremony, corporate invitation | transactional | medium; flexible design |
| /pricing | free invitation maker pricing | digital invitation cost India | comparison | high; free CTA |
| /how-it-works | how to make a digital invitation | online invitation link maker | instructional | high; start |
| /blog/send-invitations-on-whatsapp | how to send invitation on WhatsApp | WhatsApp invitation card kaise banaye | informational | high; templates |
| /blog/what-is-rsvp | what is RSVP | online invitation with RSVP | informational | high; product education |
| /blog/digital-wedding-invitation-guide | how to create digital wedding invitation | शादी का निमंत्रण कार्ड ऑनलाइन | instructional | high; wedding designs |
| /blog/birthday-invitation-card-guide | how to make a birthday card online | जन्मदिन निमंत्रण कार्ड | instructional | high; birthday designs |
| /blog/griha-pravesh-invitation-wording | Griha Pravesh invitation wording | गृह प्रवेश निमंत्रण पत्र | informational | medium; housewarming designs |
| /blog/what-is-a-digital-invitation | what is digital invitation | digital निमंत्रण पत्र | informational | medium; templates |
| /blog/how-to-create-a-free-digital-invitation | how to create digital invitation card for free | mobile invitation maker | instructional | high; create |
| /blog/invitation-card-checklist | invitation card details checklist | invitation wording and RSVP contact | informational | medium; templates |

Do not create separate synonymous doorway pages (e.g. wedding-invitation-maker and occasions/wedding). Improve existing canonical pages. Hindi examples use actual wording; no hreflang until separate complete translations exist.

## Thirty-article editorial roadmap

Eight guides are published in this release; the remaining ideas require differentiated content, review and real examples before publication. Avoid thin AI-generated articles.

1. What is a digital invitation? — published
2. How to create a digital invitation card for free — published
3. How to send an invitation card on WhatsApp — published
4. How to create an online invitation link — planned; focus on publishing and guest testing
5. Digital invitations vs printed cards — planned; practical comparison
6. How to create an invitation using a mobile phone — planned; device-specific checks
7. How much does a digital invitation cost in India? — planned; verified market pricing
8. What is RSVP and how does it work? — published
9. How to write the perfect invitation message — planned; examples by relationship
10. What information should an invitation card include? — published
11. How to create a digital Indian wedding invitation — published
12. Indian wedding invitation wording ideas — planned; separate formal and informal examples
13. Hindu wedding invitation message examples — planned; family-specific wording and sensitivity
14. How to send wedding invitations on WhatsApp — planned only if distinct from general guide (function-specific sharing)
15. How to create an engagement invitation — planned
16. Haldi and Mehndi wording ideas — planned
17. Wedding reception invitation messages — planned
18. How to create a wedding invitation with RSVP — planned; practical guest-management walkthrough
19. How to make a birthday invitation online — published
20. First birthday invitation wording ideas — planned
21. Birthday invitation messages for kids — planned; combine with #20 if substantially overlapping
22. How to send a birthday invitation on WhatsApp — planned only if distinct from #3
23. Birthday invitation ideas for adults — planned
24. Griha Pravesh invitation wording in Hindi and English — published
25. How to create a housewarming invitation online — planned; avoid duplication with #24
26. Baby shower / godh bharai wording ideas — planned
27. Naming ceremony invitation ideas — planned
28. Anniversary invitation message examples — planned
29. Mundan ceremony wording ideas — planned
30. Corporate event invitation guide — planned; document flexible Other category rather than claiming a dedicated business workflow

## Competitor observations (public source pages reviewed)

| Platform / source | Public content focus | Opportunity |
|---|---|---|
| Canva — https://www.canva.com/invitations/ | broad design and printable invitation categories | simpler Indian occasion fields and direct sharing guides |
| Greetings Island — https://www.greetingsisland.com/en/invitations | template browsing and RSVP event management | bilingual Indian examples, function schedules |
| Evite — https://www.evite.com/ | invitations, event pages and RSVP | direct Hindi/English mobile creation |
| Paperless Post — https://www.paperlesspost.com/cards/section/invitations | design-led invites, sharing and replies | explain static files versus links and transparent free access |
| WedMeGood — https://www.wedmegood.com/wedding-invitations | Indian wedding invitation maker and wedding marketplace | focus on self-service for non-wedding occasions as well |
| WeddingWire India — https://www.weddingwire.in/wedding-invitations | invitation suppliers and wedding planning | practical do-it-yourself wording and sharing guides |
| IndiaDigital — https://www.indiadigital.org/invites/ | India-focused invitation websites and language support | differentiate on concise bilingual workflows and clear privacy |

No proprietary visibility, backlink, keyword volume, competitor Lighthouse or conversion data measured. Do not copy designs or articles.

## Webmaster setup (owner access required)

- Google Search Console: add the createinvite.in Domain property; use the exact DNS TXT record shown by Google (or a verified URL-prefix property for https://www.createinvite.in/). Existing Google verification meta is retained; do not replace without a verified new value. Open Sitemaps and submit https://www.createinvite.in/sitemap.xml. Inspect home, template and guide URLs, monitor Page indexing and Core Web Vitals reports.
- Bing Webmaster Tools: import a verified Search Console site or add and verify the www site using the provided method. Submit the same sitemap and use URL inspection.
- GA4: confirm the existing measurement stream receives page_view and allowed fixed events. Disable automatic enhanced measurement for link/form data that might reveal sensitive content. Review consent and privacy. New blog CTA uses consent-controlled fixed event names. Do not send actual names, guest data, invitation links, tokens or private flow URLs. Checkout/payment events are not applicable until checkout exists.
- Keyword research: use Search Console search queries after impressions accrue, Google Trends India for relative interest, and Keyword Planner if a free accessible account is available. Record ranges and date; avoid invented difficulty scores.
- Use Google's Rich Results Test and validator.schema.org for public URLs; JSON-LD tests check syntax and consistency but do not establish rich-result eligibility.
- llms.txt is optional factual navigation, not a ranking guarantee. Google AI features follow ordinary Search eligibility: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide. OpenAI crawler details: https://developers.openai.com/api/docs/bots.

## Ethical promotion plan

Week 1: create a real walkthrough of a fictional wedding invitation, a Hindi/English Griha Pravesh example and a WhatsApp/RSVP tutorial. Publish useful screenshots and videos on Instagram, Pinterest and YouTube, linking to the relevant guide, not a private invite.
Week 2: offer useful original wording examples to Indian wedding planners, event blogs and photographers. Only request links where the content genuinely benefits their audience. Do not buy links or automate outreach spam.
Weeks 3–4: publish the next distinct guides based on Search Console queries and actual feedback, add relevant internal links, monitor clicks/creation conversion, and improve pages that earn impressions but do not get clicks. No fake reviews, invented brand mentions or ineligible Google Business Profile.

## Performance and remaining validation

Baseline live mobile Lighthouse (one lab run): performance 85, accessibility 97, best practices 100, SEO 100; LCP 3619 ms, CLS 0.037, TBT 64 ms. Not field p75 Core Web Vitals or INP. Maintain responsive breakpoints, use server-rendered content, existing optimized image component and static article/social routes, no new production packages. The existing catalog intentionally requests current active templates; do not cache deactivated designs indefinitely. The remaining authenticated flows, actual WhatsApp preview caching, live email, external validators and webmaster reports require separate verified access. Existing paid checkout is intentionally unavailable. No indexing/ranking guarantee.
