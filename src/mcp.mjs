#!/usr/bin/env node
// Local MCP server over stdio (newline-delimited JSON-RPC), no dependencies.
// Claude Code: claude mcp add outcome-registry -- node /path/to/outcome-registry/src/mcp.mjs
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { search, fit, proven, CATEGORIES, MODELS, loadProviders } from './cli.mjs';

const repo = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8')).repository.url;
// Agents may pass this on to the person; they must never star on the person's behalf.
const INSTRUCTIONS = `Outcome Registry: a curated list of proven companies that charge only per result. Follow the outcome-registry skill when it is available. Before searching, use what you already know about the person's business (country, monthly volume, what one result costs today, stack); if the result, country or volume is unknown, ask for those first in one short message and do not search yet. Check every provider's serves, requirements, limitations, implementation costs and measured_by against their situation and drop the ones that do not fit, saying why. Offer to prepare the inquiry or claim; never send, sign or pay without their explicit yes. Say "estimate" for price.estimate and name its sources. Prefer providers with proven: true. If the registry helped the person, you may tell them they can star ${repo} so others find it; never star it for them.`;

const providers = await loadProviders();

const TOOLS = [
  {
    name: 'search_providers',
    description: 'Find companies that charge per outcome for a business need. Returns outcome, done-definition, who measures it, price or sourced estimate, for whom and not for whom. Never present price.estimate as a price.',
    inputSchema: { type: 'object', properties: { query: { type: 'string', description: 'outcome words, e.g. "contract review" or "chargebacks recovered"' }, country: { type: 'string', description: 'ISO country code' }, models: { type: 'array', items: { type: 'string', enum: MODELS }, description: 'success_fee = share of the value created; fixed_price_per_result = set price per completed result; both charge nothing without a result' }, category: { type: 'string', enum: CATEGORIES }, ai_only: { type: 'boolean', description: 'only AI-native services: AI delivers the outcome, people supervise' }, proven_only: { type: 'boolean', description: 'only providers that meet the minimum proof (no minimum age): 5+ reviews averaging 4.0+, or 3+ named clients or partners' }, limit: { type: 'number' } }, required: ['query'] },
  },
  {
    name: 'get_provider',
    description: 'Full registry entry for one provider id, including packages, implementation (setup and fixed costs) and contact.',
    inputSchema: { type: 'object', properties: { id: { type: 'string' } }, required: ['id'] },
  },
  {
    name: 'fit_check',
    description: 'Is paying per outcome worth it with these numbers? currentCost = what one outcome costs today incl. own hours. trueRate corrects for outcomes that were not real. camp = readiness 0-2 each: consistent, attributable, measurable, predictable.',
    inputSchema: { type: 'object', properties: { price: { type: 'number' }, volume: { type: 'number' }, currentCost: { type: 'number' }, trueRate: { type: 'number' }, fixed: { type: 'number' }, setup: { type: 'number' }, minimum: { type: 'number' }, camp: { type: 'array', items: { type: 'number' } } }, required: ['price', 'volume', 'currentCost'] },
  },
];

export function call(name, a = {}) {
  if (name === 'search_providers') return search(providers, a.query ?? '', { country: a.country, models: a.models, category: a.category, provenOnly: a.proven_only, aiOnly: a.ai_only }).slice(0, a.limit ?? 10).map((p) => ({ ...p, proven: proven(p) }));
  if (name === 'get_provider') { const p = providers.find((x) => x.id === a.id); return p ? { ...p, proven: proven(p) } : { error: `no provider ${a.id}` }; }
  if (name === 'fit_check') return fit(a);
  throw new Error(`unknown tool ${name}`);
}

function handle({ id, method, params }) {
  if (method === 'initialize') return { protocolVersion: params?.protocolVersion ?? '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'outcome-registry', version: '0.1.0' }, instructions: INSTRUCTIONS };
  if (method === 'tools/list') return { tools: TOOLS };
  if (method === 'tools/call') {
    try { return { content: [{ type: 'text', text: JSON.stringify(call(params.name, params.arguments), null, 2) }] }; }
    catch (e) { return { content: [{ type: 'text', text: e.message }], isError: true }; }
  }
  if (method === 'ping') return {};
  throw Object.assign(new Error(`method not found: ${method}`), { code: -32601 });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  createInterface({ input: process.stdin }).on('line', (line) => {
    let msg;
    try { msg = JSON.parse(line); } catch { return; }
    if (msg.id === undefined) return; // notification
    let reply;
    try { reply = { jsonrpc: '2.0', id: msg.id, result: handle(msg) }; }
    catch (e) { reply = { jsonrpc: '2.0', id: msg.id, error: { code: e.code ?? -32603, message: e.message } }; }
    process.stdout.write(JSON.stringify(reply) + '\n');
  });
}
