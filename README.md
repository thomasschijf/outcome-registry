# Outcome Registry

An open list of companies that charge for **outcomes**, not seats, hours or usage. People and AI agents can search it to answer one question: *who will deliver this result for me, on what terms, and is it worth it?*

It is a curated list. Every entry is checked on the vendor's own pricing page and is proven by reviews and ratings on an independent platform, by named business clients, or, for young companies, by outside coverage of funding and clients. Candidates that fail are left out.

## Install

In Claude Code (2.1.275 or later):

```sh
/plugin install outcome-registry --marketplace thomasschijf/outcome-registry
```

This adds the skill and a local MCP server (`search_providers`, `get_provider`, `fit_check`). Node 22 or later must be installed; there are no other dependencies.

Then ask for the result you want, for example "who can recover our chargebacks for a success fee?". The skill starts from what your agent already knows about your business, asks only what is missing (result, country, volume, current cost), checks each offer's limitations, requirements and fixed fees against your situation, runs a fit check, and can prepare the inquiry or claim for you to approve. It never sends, signs or pays without your yes.

**Other agents.** Any MCP client can run the same server: `node src/mcp.mjs` from a clone of this repository. Or search from the command line:

```sh
node src/cli.mjs search "contract review" --country NL --proven
node src/cli.mjs fit --price 0.99 --volume 800 --current-cost 4 --true-rate 0.7
```

## What counts

| `pricing_model` | Meaning | Example |
|---|---|---|
| `success_fee` | A share of the value created (recovered, saved, salary, deal value); nothing without it | Chargeflow: 25% of recovered chargebacks |
| `fixed_price_per_result` | A set price per completed result; nothing if there is no result | Fin: $0.99 per resolved conversation |

Also listed: a fixed price per completed piece of work in fields that bill by the hour (legal, regulatory, consulting, accounting, engineering), paid only on completion.

Not listed: fixed price per deliverable whatever the result in other fields, charges for non-results (per assist, per handoff, per conversation), seat or subscription pricing, credits, per-conversation or per-minute billing, hourly work, retainers.

## Focus

Mainly **service as software**: AI delivers a result defined upfront and you pay for that result. Classic no-cure-no-pay firms are listed too. `ai_delivery` says how the work is done: `ai_native`, `ai_assisted` or `human`; `search --ai` shows only AI-native providers.

## What counts as a service

The provider delivers the finished result itself, with people, AI or both, and carries the risk: no result, no pay ("service as software": you buy the work done, not a tool to do it). An AI agent that resolves the ticket, or that operates your CRM or another UI by itself, counts. A dialer, claims tool or CRM your own staff must operate does not, even if it is priced per result.

## Each entry

`data/providers/<id>.json`, one file per provider:

- `serves`: ISO country codes (or `EU`) where the provider delivers, next to `country` (where it is based)
- `category`: one of `data/categories.json`; `sector` is the finer label
- `proof`: `in_business_since`, `reviews` [{platform, rating, count, url}], `clients_or_partners` [{name, url}], `track_record`. **Proven** = 5+ reviews averaging 4.0+ on one independent platform, or 3+ named clients or partners. Search ranks proven providers first; `--proven` shows only those.
- `pays_for`: what you pay for beyond the work itself: `risk` (the vendor carries the cost of failure; true for every entry), `trust` (the result is confirmed outside the vendor: a third party, the payment itself or you), `data` (the vendor learns across many clients, so each case makes the next one cheaper)
- `worth_it`: researched verdict, best when, watch out, compared with the alternative
- `packages`: per plan `name`, `fixed_price`, `outcome_price`, `includes`
- `implementation`: `setup_cost`, `recurring_fixed_cost`, `is_estimate`, `sources`, `requirements`. An estimate always names its sources.
- `clarity`: our own read of the vendor's site as a buyer would walk it, each 0 (missing or vague), 1 (partly clear) or 2 (clear and specific): `onboarding` (how little effort and data is needed upfront before the first result), `next_steps` (the steps after sign-up or the first call are spelled out and easy to follow), `pricing` (price, what counts as a result and the terms are on the site), `audience` (says exactly which company type, size, volume and stack it is for), `value` (concrete, checkable value: numbers, cases, guarantees, not slogans). Plus `steps` (the path to the first result as the site describes it, e.g. "connect Zendesk → test on past tickets → go live"), `notes` (what is unclear or looks prototype-stage) and `checked` (date). `sales_led: true` marks an established vendor (real revenue, named enterprise customers) that explains its offer only through sales; its low score is not a prototype signal and does not lower its ranking. The total (0-10) counts in ranking; below 5 without `sales_led` usually means a prototype-stage offer.
- `contact`: how to inquire: `method` (sign-up, contact form, book a call, email, phone), `url`, `note`
- `outcome`, `outcome_unit`, `done_definition`, `measured_by`: what you get, and who decides it is done
- `pricing_model`, `price.text` when public, `price.estimate` with `sources` when not (never a bare guess)
- `for_whom`, `not_for`: who it suits (company type and size, volume, countries, stack) and which buyers it does not suit yet
- `limitations`: product gaps against others in the field, geography, legal and compliance, commercial terms (minimums, caps, court fees)
- `requirements`, `limitations`, `trust`, `agent_access`
- `sources`, `verified.date`, `verified.level` (`vendor_page`, `secondary`, `estimates`)

`unknown, enrich` marks a field nobody has checked yet.

## Contributing

Know a company that charges only per result? Add `data/providers/<id>.json` (see `AGENTS.md` for what qualifies and how to write an entry), run `node src/cli.mjs validate`, and open a pull request.

## Licence

Code MIT. Data CC BY 4.0: cite the registry and the sources listed in each entry.
