# Content sources

This project redesigns the UI of https://wind-think.com/en/. Creative titles and presentation copy are permitted, but company facts, project details, capacities, clients and service claims must remain accurate and aligned with the official source. Do not invent factual claims.

- References: https://wind-think.com/en/references/
- About: https://wind-think.com/en/about-us/
- Partners: https://wind-think.com/en/partners/
- Services: use the individual service pages linked from the original English website.

Reference popup descriptions were supplied by the user and checked against the official References page. Reference card client names and scope descriptions use the same data. The stock project photos are illustrative, not verified photographs of the named projects.

`src/data/projects.js` is the single source for reference cards, project details, service filters, enquiry context and metadata. Stable slugs identify projects independently of their display titles. Preserve the supplied client names, capacities, countries and detailed scopes when changing presentation.

Logo sources and photo credits are recorded in `public/assets/reference-logo-sources.txt` and `public/assets/reference-photo-credits.txt`. Reference images have local 640px and 1280px WebP variants; all card and detail views identify the photography as illustrative. Replace them with approved site photography when available, and update captions and credits together.

The remaining About, Partners, Services and Contact redesign copy still requires a full source-alignment audit. Do not describe it as fully verified against the original website.
