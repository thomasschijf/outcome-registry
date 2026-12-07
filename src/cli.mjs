#!/usr/bin/env node
// node src/cli.mjs validate   (also rewrites data/providers/*.json as indented JSON)
// node src/cli.mjs search "contract review" [--country US] [--model success_fee,fixed_price_per_result] [--category legal-services] [--proven] [--json]
// node src/cli.mjs fit --price 0.99 --volume 1000 --current-cost 4 [--true-rate 0.8] [--fixed 0] [--setup 0] [--minimum 0] [--camp 2,1,2,2]
import { readFile, readdir, writeFile } from 'node:fs/promises';

// success_fee: a share of the value created (recovered, saved, salary, deal), nothing without it.
// fixed_price_per_result: a set price per completed result (resolution, meeting held, refund won), nothing without it.
// Fixed platform or setup fees on top of the per-result charge go in `implementation`. Pricing per deliverable whatever the result is not listed.
export const MODELS = ['success_fee', 'fixed_price_per_result'];
const ALIAS = { A: 'success_fee', B: 'fixed_price_per_result' };
const toModel = (m) => ALIAS[m] ?? m;
const REQUIRED = ['id', 'name', 'website', 'country', 'category', 'sector', 'outcome', 'pricing_model', 'ai_delivery', 'price', 'for_whom', 'not_for', 'sources', 'verified'];

const KNOWN = [...REQUIRED, 'outcome_unit', 'done_definition', 'measured_by', 'requirements', 'limitations', 'trust', 'agent_access', 'serves', 'proof', 'worth_it', 'packages', 'implementation', 'contact', 'clarity', 'pays_for'];
// pays_for: what the buyer pays for beyond the work itself. risk = vendor carries the cost of failure (all providers); trust = the result is confirmed outside the vendor (third party, payment, client); data = vendor learns across many clients.
export const PAYS_FOR = ['risk', 'trust', 'data'];

const [cmd, ...rest] = process.argv.slice(2);
const opt = (name, def) => { const i = rest.indexOf(`--${name}`); return i >= 0 ? rest[i + 1] : def; };
// One file per provider (data/providers/<id>.json), so parallel contributions do not conflict.
export async function loadProviders() {
  const dir = new URL('../data/providers/', import.meta.url);
  const files = (await readdir(dir)).filter((f) => f.endsWith('.json')).sort();
  return Promise.all(files.map(async (f) => JSON.parse(await readFile(new URL(f, dir), 'utf8'))));
}
const providers = await loadProviders();
export const CATEGORIES = JSON.parse(await readFile(new URL('../data/categories.json', import.meta.url), 'utf8'));

// Minimum proof (no minimum age): either 5+ reviews averaging 4.0+ on one independent platform, or 3+ named clients or partners.
export function proven(p) {
  const pr = p.proof;
  if (!pr) return false;
  const reviews = (pr.reviews ?? []).some((r) => r.count >= 5 && r.rating >= 4);
  return reviews || (pr.clients_or_partners ?? []).length >= 3;
}

// Our own read of the vendor site, each 0-2: little upfront effort, clear next steps, clear pricing, specific audience, concrete value.
export const CLARITY = ['onboarding', 'next_steps', 'pricing', 'audience', 'value'];
// clarity.sales_led: a mature vendor that explains its offer only through sales (enterprise); a low score then is not a prototype signal.
export const clarity = (p) => (p.clarity ? CLARITY.reduce((n, k) => n + (p.clarity[k] ?? 0), 0) : null);

export function validate(list) {
  const errors = [];
  const ids = new Set();
  for (const p of list) {
    const at = p.id ?? p.name ?? '?';
    for (const k of REQUIRED) if (p[k] == null || p[k] === '') errors.push(`${at}: missing ${k}`);
    for (const k of Object.keys(p)) if (!KNOWN.includes(k)) errors.push(`${at}: unknown field ${k}`);
    if (ids.has(p.id)) errors.push(`${at}: duplicate id`);
    ids.add(p.id);
    if (p.pricing_model && !MODELS.includes(p.pricing_model)) errors.push(`${at}: pricing_model must be one of ${MODELS}`);
    if (p.category && !CATEGORIES.includes(p.category)) errors.push(`${at}: category must be one of data/categories.json`);
    if (p.implementation?.is_estimate && !p.implementation.sources?.length) errors.push(`${at}: implementation estimate without sources`);
    if (p.ai_delivery && !AI_DELIVERY.includes(p.ai_delivery)) errors.push(`${at}: ai_delivery must be one of ${AI_DELIVERY.join(', ')}`);
    if (p.pays_for && !(Array.isArray(p.pays_for) && p.pays_for.every((x) => PAYS_FOR.includes(x)))) errors.push(`${at}: pays_for must be a list of ${PAYS_FOR.join(', ')}`);
    if (p.contact && !/^https?:\/\//.test(p.contact.url ?? '')) errors.push(`${at}: contact needs a url`);
    if (p.proof?.reviews?.some((r) => !/^https?:\/\//.test(r.url ?? ''))) errors.push(`${at}: every review needs a url`);
    if (p.proof?.clients_or_partners?.some((c) => !/^https?:\/\//.test(c.url ?? ''))) errors.push(`${at}: every client or partner needs a url as evidence`);
    if (p.price && !p.price.public && !p.price.estimate) errors.push(`${at}: price not public, so price.estimate with sources is required`);
    if (p.price?.estimate && !p.price.estimate.sources?.length) errors.push(`${at}: estimate without sources`);
    if (!Array.isArray(p.sources) || !p.sources.every((s) => /^https?:\/\//.test(s.url))) errors.push(`${at}: sources must be [{url, note}]`);
    if (p.clarity && CLARITY.some((k) => ![0, 1, 2].includes(p.clarity[k]))) errors.push(`${at}: clarity needs ${CLARITY.join(', ')} each 0, 1 or 2`);
    if (p.clarity?.sales_led != null && typeof p.clarity.sales_led !== 'boolean') errors.push(`${at}: clarity.sales_led must be true or false`);
    try { new URL(p.website); } catch { errors.push(`${at}: website is not a URL`); }
  }
  return errors;
}

// ai_delivery: ai_native = AI does the work, people supervise; ai_assisted = people do the work with AI help; human = no material AI.
export const AI_DELIVERY = ['ai_native', 'ai_assisted', 'human'];

const EU = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE'.split(' ');
// shortcut: EMEA = EU + rest of Europe + main Middle East and African markets; extend when a provider needs another country.
const EMEA = [...EU, ...'GB CH NO IS LI AE SA QA BH KW OM IL EG MA NG KE ZA TR'.split(' ')];
// A provider serves a country when it is based there, lists it, or lists a region (EU, EMEA, GLOBAL) that contains it.
export function serves(p, country) {
  const c = country.toUpperCase();
  return [p.country, ...(p.serves ?? [])].some((s) => {
    const r = s.toUpperCase();
    return r === c || r === 'GLOBAL' || (r === 'EU' && (c === 'EU' || EU.includes(c))) || (r === 'EMEA' && (c === 'EMEA' || EMEA.includes(c)));
  });
}

export function search(list, query, { country, models, category, provenOnly, aiOnly } = {}) {
  const terms = query.toLowerCase().split(/\W+/).filter((t) => t.length > 2);
  return list
    .filter((p) => !country || serves(p, country))
    .filter((p) => !models || models.map(toModel).includes(p.pricing_model))
    .filter((p) => !category || p.category === category)
    .filter((p) => !provenOnly || proven(p))
    .filter((p) => !aiOnly || p.ai_delivery === 'ai_native')
    .map((p) => {
      const hay = [p.name, p.category, p.sector, p.outcome, p.for_whom, p.outcome_unit].join(' ').toLowerCase();
      return { p, score: terms.filter((t) => hay.includes(t)).length + (proven(p) ? 0.5 : 0) + (p.ai_delivery === 'ai_native' ? 0.5 : 0) + (p.clarity?.sales_led ? 0.5 : (clarity(p) ?? 0) / 10) };
    })
    .filter((r) => r.score >= 1 || !terms.length)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.p);
}

// Effective price corrects for "resolutions" that were not real; saving compares with what one outcome costs you today.
export function fit({ price, volume, currentCost, trueRate = 1, fixed = 0, setup = 0, minimum = 0, camp = [] }) {
  const effectivePrice = price / trueRate;
  const billed = Math.max(volume, minimum);
  const monthlyNew = billed * price + fixed;
  const monthlySaving = volume * currentCost - monthlyNew;
  const paybackMonths = setup > 0 ? (monthlySaving > 0 ? setup / monthlySaving : Infinity) : 0;
  const campScore = camp.reduce((a, b) => a + b, 0);
  const blockers = [];
  if (volume < minimum) blockers.push(`volume ${volume} below the provider minimum ${minimum}`);
  if (camp.length === 4 && campScore < 5) blockers.push(`outcome readiness ${campScore}/8 (below 5: prefer a fixed price)`);
  if (monthlySaving <= 0) blockers.push('no saving at this volume');
  if (paybackMonths > 6) blockers.push(`payback ${paybackMonths.toFixed(1)} months (over 6)`);
  return { effectivePrice, monthlyNew, monthlySaving, paybackMonths, campScore: camp.length ? campScore : null, verdict: blockers.length ? 'not a fit yet' : 'fit', blockers };
}

if (cmd === 'validate') {
  // Agents sometimes write a provider on one line: rewrite every file as indented JSON.
  const dir = new URL('../data/providers/', import.meta.url);
  for (const f of (await readdir(dir)).filter((f) => f.endsWith('.json'))) {
    const text = await readFile(new URL(f, dir), 'utf8');
    const pretty = JSON.stringify(JSON.parse(text), null, 2) + '\n';
    if (text !== pretty) { await writeFile(new URL(f, dir), pretty); console.log(`formatted ${f}`); }
  }
  const errors = validate(providers);
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log(`${providers.length} providers valid`);
} else if (cmd === 'search') {
  const query = rest.filter((a, i) => !a.startsWith('--') && !rest[i - 1]?.startsWith('--')).join(' ');
  const hits = search(providers, query, { country: opt('country'), models: opt('model')?.split(','), category: opt('category'), provenOnly: rest.includes('--proven'), aiOnly: rest.includes('--ai') });
  if (rest.includes('--json')) console.log(JSON.stringify(hits, null, 2));
  else for (const p of hits) console.log(`${p.name} [${p.pricing_model}${proven(p) ? ', proven' : ''}] ${p.country} ${p.category} | ${p.outcome} | ${p.price.public ? p.price.text : `estimate: ${p.price.estimate.text}`}`);
} else if (cmd === 'fit') {
  const n = (k, d) => Number(opt(k, d));
  console.log(JSON.stringify(fit({ price: n('price'), volume: n('volume'), currentCost: n('current-cost'), trueRate: n('true-rate', 1), fixed: n('fixed', 0), setup: n('setup', 0), minimum: n('minimum', 0), camp: opt('camp')?.split(',').map(Number) ?? [] }), null, 2));
} else if (import.meta.url === `file://${process.argv[1]}`) {
  console.log('commands: validate | search <query> [--country X] [--model success_fee,fixed_price_per_result] [--category X] [--proven] [--ai] [--json] | fit --price --volume --current-cost [...]');
}
