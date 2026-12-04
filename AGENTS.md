# Outcome Registry: guide for agents

An open registry of companies that charge only per outcome, readable by people and AI agents. See `README.md` for the data format and usage.

## Focus: AI-native services

The registry is mainly for **service as software**: companies where AI delivers a result that is defined upfront (a resolved ticket, a booked meeting, a recovered refund, a placed hire) and the buyer pays for that result. Classic no-cure-no-pay firms belong too, but AI-native providers come first in discovery and search. Record how the work is done in `ai_delivery`: `ai_native` (AI does the work, people supervise), `ai_assisted` (people do the work with AI help) or `human`.

## What belongs in the registry

- **Pricing models** (`pricing_model`, always explicit):
  - `success_fee`: a share of the value created (recovered, saved, salary, deal value).
  - `fixed_price_per_result`: a set price per completed result.
  - Both charge nothing when there is no result. The vendor does not have to say "outcome-based", but the model must be clear from its own site.
- **Fixed price instead of hourly:** in fields where hourly billing is the norm (legal, regulatory, consulting, accounting, engineering, healthcare admin), a fixed price per completed piece of work counts as `fixed_price_per_result` when it is set upfront per defined result (a filed FDA submission, a registered trademark, closed books, a merged fix) and paid only on completion, with no hourly or retainer fees. `done_definition` names the completion point; payment on approval (FDA clearance, granted patent) ranks above payment on filing.
- **Not listed:** fixed price per deliverable whatever the result (outside hourly-billed fields, see above); charges for non-results (per assist, handoff, conversation); seats, subscriptions without a per-result charge, credits, retainers, hourly work.
- **Fixed fees on top are allowed:** a platform or setup fee plus a per-result charge stays in the registry, with the fixed part in `implementation` (`is_estimate` plus sources when not public) and each plan in `packages`.
- **Per-result as an option:** if a vendor offers per-result pricing as a choice next to another model (e.g. Decagon: per resolution or per conversation), list it; only the per-result option counts, and `packages` and `limitations` say so.
- **Who pays does not matter** (customer or counterparty), as long as payment depends only on the result.
- **The vendor carries the risk:** it delivers the result itself (people, AI or both). An AI agent that operates the buyer's CRM, inbox or other UI by itself counts. Software the buyer's own staff must operate does not, even when priced per result.
- **Scope:** services for businesses, plus consumer claims (flights, refunds, fines, tax refunds, rent). Not estate agents, personal-injury lawyers, directories or marketplaces.
- **Proven only:** no minimum age; one of: 5+ reviews averaging 4.0+ on one independent platform; 3+ named business clients or partners, each with its own website as URL (logos, company testimonials or cases on the vendor's own site count); or, for young companies, outside coverage (article, press release, LinkedIn, YC or investor page) showing funding plus named clients or clear growth. Weak proof (unnamed rating source, unnamed or private-person testimonials) does not count; scam complaints exclude a vendor.
- **No retainers:** a fixed fee paid regardless of the result excludes a vendor; a platform fee that enables per-result work is allowed.
- **Diversity:** once a category has 3 providers in a country, search other kinds of services and other sources instead.
- **No exclusion list:** a provider is in the registry or not mentioned at all.

## Writing entries

- One file per provider in `data/providers/<id>.json`, in English, in your own words. Every number has a source URL.
- Check the pricing model on the vendor's own pricing, FAQ or terms pages. A price that is not public goes in `price.estimate` with sources, never as a bare guess.
- `for_whom`: company type and size, volume, countries, required stack, budget where fixed costs matter.
- `limitations`: product gaps against others in the field, geography, legal and compliance, commercial terms (minimums, caps, court fees).
- `clarity`: rate the vendor site 0-2 on onboarding effort, next steps, pricing, audience and value (see README); the more specific the site, the higher. Many young AI vendors look prototype-stage: say so in `clarity.notes`.
- `"unknown, enrich"` marks a field nobody has checked yet; prefer it to generic text.
- Never copy descriptions from directories (no reuse licence). The AI-Native Services Map no longer serves company data and its terms forbid collection: do not fetch it; a person may browse it for ideas. Find new providers by searching for the pricing model (pay per resolution, pay per meeting, success fee, no cure no pay) and verify on the vendor's site.
- Free sources that help:
  - discovery: web search, Hacker News via the Algolia API (`hn.algolia.com/api/v1/search?query=...`, e.g. "Launch HN" posts about outcome pricing), Y Combinator company pages (`ycombinator.com/companies/<slug>`; robots.txt disallows the search URLs), Product Hunt, investor market maps (cite, never copy);
  - proof of age: the Wayback Machine (`web.archive.org/cdx/search/cdx?url=<domain>&limit=1` gives the first capture), company registers (UK Companies House, OpenCorporates, the Dutch KvK), Wikipedia;
  - proof of quality: Trustpilot, Feedback Company, Kiyoh, Google, G2, Capterra, Clutch, app stores; named clients on the vendor's case pages.

## Contributing

- Add or fix one file in `data/providers/<id>.json`; copy the shape of an existing entry (all fields, `proof`, `worth_it`, `contact`, `clarity`, `packages`, `implementation`).
- Run `node src/cli.mjs validate` (Node 22+, no dependencies) before opening a pull request. It also rewrites the files as indented JSON.
- Categories are fixed in `data/categories.json`.
