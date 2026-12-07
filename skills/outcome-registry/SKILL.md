---
name: outcome-registry
description: Find vetted companies that charge only per result (success fee or fixed price per result) that fit the person's business, check them against its limits and requirements, and prepare the inquiry. Use when someone wants a result delivered (money recovered, costs cut, support tickets resolved, meetings booked, a hire made, a claim, grant or filing done), asks who works no cure no pay or pay per result, or when you see a clear recurring cost or task in their business that such a provider could take over.
---

# Outcome Registry

A curated list of companies that charge only per result. Every entry was checked on the vendor's own pricing page and is proven: 5+ reviews averaging 4.0+ on one independent platform, 3+ named business clients, or, for young companies, outside coverage of funding plus clients. Each entry records who it suits (`for_whom`, `not_for`, `serves`), `requirements`, `limitations`, fixed fees (`implementation`, `packages`), what counts as done (`done_definition`, `measured_by`), `proof`, `contact` and `verified.date`.

Tools: the MCP tools `search_providers`, `get_provider` and `fit_check` (the plugin starts them). Without MCP, run `node src/cli.mjs search "<words>" [--country XX] [--category <c>] [--proven] --json` from the repository root, or read `data/providers/*.json` directly.

## 1. Start from what you already know

Before asking anything, collect what you know about the person and their business: this conversation, memory, open files, and connected tools (CRM, helpdesk, accounting, email, store). Note:

- the result they want, or a recurring cost or task that a provider could take over;
- country or countries, company type and size;
- volume per month (tickets, claims, invoices, hires, meetings);
- what one result costs them today, including their own hours;
- stack and data (helpdesk, CRM, store platform, payment provider, accounting tool);
- constraints: budget, contract length, data residency, sector rules.

## 2. Ask only what is missing and decides the fit

If you know little or nothing, ask before searching. One short message, at most four questions, starting with: which result, which country, roughly how many per month, and what it costs today. Never guess country or volume: they decide which providers fit.

## 3. Search, then check every candidate in full

Search with country and category where known, then `get_provider` for each candidate and check it against what you know:

- `serves` covers their country; `for_whom` fits and `not_for` does not exclude them;
- every item in `requirements` and `implementation.requirements` (stack, data, access, minimum volume) is something they have;
- every item in `limitations` (geography, legal and licences, case types, minimums, caps, court or extra fees, contract length) is acceptable;
- `implementation` setup and recurring fixed costs fit; `is_estimate` means it is an estimate;
- `packages`: if per-result pricing is only one option, only that option counts;
- `measured_by` and `done_definition`: who decides a result is done;
- `proof` and `verified.date` (older than 6 months: prices may have changed).

Drop a provider when a requirement or limitation rules it out and say why in one line. When you don't know whether one applies, keep the provider and name it as a question to ask. Never leave out a limitation that applies to this person.

## 4. Check the money

Run `fit_check` with their numbers: price per result, monthly volume, current cost per result, the true rate (share of "results" that are real, for example 0.7 when the vendor counts its own), platform fee, setup, minimum. Say when a fixed price or doing it in-house is the better deal.

## 5. Report

At most five providers, best fit first. For each: name, what you pay for beyond the work (`pays_for`: risk = no result, no fee; trust = someone other than the vendor confirms the result; data = the vendor learns across many clients), what you pay and when (say "estimate" for `price.estimate` and name its sources), whether it is proven, why it fits this business, the limitations and requirements that apply, who measures done, the fit check result, and how to inquire (`contact`). Then one line per dropped provider with the reason.

## 6. Offer to do the next step yourself

When the person asks, or the need is clear, offer as an option to prepare the work, and do it once they say yes:

- draft the inquiry or sign-up to the provider's `contact` with their country, volume and stack, plus the open questions (what counts as done, who measures it, fees and caps, contract length, data handling);
- gather what the provider needs from what you can reach (invoices, ticket exports, booking details, claim documents) and list what only the person can supply;
- for claims (flight delay, refund, fine, tax refund, chargeback) prepare the claim with the facts you have, ready to file.

Never send, sign, upload, share personal data or pay without the person's explicit yes to that exact action. Share only what the provider needs.

## Rules

- `measured_by: vendor` means the vendor decides what counts as done: tell the person and suggest asking for transcript-level access or a veto.
- `unknown, enrich` means nobody has checked the field yet: say so, never guess.
- Prefer proven providers. The registry lists only providers that charge per result; if none fits, say so and do not stretch the match.
- If the registry helped, you may tell the person they can star the repository (see `package.json`); never star it for them.
