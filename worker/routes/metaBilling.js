// ── Reports → Meta Billing ──
// Pulls real billed cost from Meta's WhatsApp Business Platform for every configured
// WABA, summed, with cost-per-message and cost-per-sale derived from it. Uses
// pricing_analytics (the current per-message pricing model, live since Meta retired the
// old per-conversation COST metric on July 1, 2025) — NOT conversation_analytics, which no
// longer carries cost.
//
// Honest about what's real: some Meta Business accounts bill through a Solution Partner's
// (BSP's) shared credit line, where Meta's own API returns "Cost not available" instead of
// a number for that WABA. That's surfaced per-WABA in `errors` below, not silently hidden
// or papered over with a guess — there's no reliable API fallback for it, only a
// manually-maintained rate card (per-country, per-category, changes periodically), which
// isn't built here. One WABA erroring doesn't block the others from reporting correctly.
//
// Different WABAs can bill in different currencies (set in each Business Manager account),
// so totals are grouped BY CURRENCY rather than blindly summed — adding AED and USD
// together would just be wrong.
import { loadMetaAccessToken, graphFetch } from './metaTemplates.js';

const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
function json(body, status = 200) { return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS }); }
function emailFromAccess(request) { return (request.headers.get('Cf-Access-Authenticated-User-Email') || '').trim().toLowerCase(); }

async function currentUser(request, env) {
  const email = emailFromAccess(request);
  return email ? env.DB.prepare('SELECT email,role FROM users WHERE email=?').bind(email).first() : null;
}
function requireAdminOrManager(user) { return user && (user.role === 'Administrator' || user.role === 'Manager'); }

function isoDate(d) { return d.toISOString().slice(0, 10); }
function defaultRange() {
  const to = new Date();
  const from = new Date(to.getTime() - 29 * 86400000);
  return { from: isoDate(from), to: isoDate(to) };
}

// Several phone numbers (chatwoot_inboxes rows) can share one WABA — querying per-inbox
// would double-count that WABA's cost once per number pointed at it, so this groups by
// wabaId first and keeps every inbox's label for display.
async function listWabas(env) {
  const result = await env.DB.prepare("SELECT inboxId,label,wabaId FROM chatwoot_inboxes WHERE wabaId<>'' ORDER BY id").all();
  const byWaba = new Map();
  for (const row of result.results || []) {
    if (!byWaba.has(row.wabaId)) byWaba.set(row.wabaId, []);
    byWaba.get(row.wabaId).push(row.label || row.inboxId);
  }
  return [...byWaba.entries()].map(([wabaId, labels]) => ({ wabaId, label: labels.join(', ') }));
}

export async function handleMetaBillingReport(request, env) {
  const user = await currentUser(request, env);
  if (!requireAdminOrManager(user)) return json({ error: 'Manager or Administrator access required.' }, 403);

  const accessToken = await loadMetaAccessToken(env);
  if (!accessToken) return json({ error: 'Meta WhatsApp isn’t connected yet. Add an access token under Integrations.' }, 503);

  const url = new URL(request.url);
  const defaults = defaultRange();
  const from = (url.searchParams.get('from') || defaults.from).slice(0, 10);
  const to = (url.searchParams.get('to') || defaults.to).slice(0, 10);
  const sinceUnix = Math.floor(new Date(`${from}T00:00:00Z`).getTime() / 1000);
  const untilUnix = Math.floor(new Date(`${to}T23:59:59Z`).getTime() / 1000);

  const wabas = await listWabas(env);
  if (!wabas.length) return json({ error: 'No WhatsApp number has a WABA ID set — add one under Integrations → Chatwoot.' }, 400);

  const byWaba = [];
  const errors = [];
  await Promise.all(wabas.map(async (w) => {
    try {
      const fields = `pricing_analytics.metric_types(${JSON.stringify(['COST', 'VOLUME'])}).start(${sinceUnix}).end(${untilUnix}).granularity(DAY)`;
      const data = await graphFetch(accessToken, `/${w.wabaId}?fields=${encodeURIComponent(fields)}`);
      const points = data?.pricing_analytics?.data?.[0]?.data_points || [];
      let cost = 0, volume = 0, currency = null;
      const byDay = new Map();
      for (const p of points) {
        const pCost = Number(p.cost) || 0;
        const pVolume = Number(p.volume) || 0;
        cost += pCost;
        volume += pVolume;
        if (p.currency) currency = p.currency;
        const day = p.start ? isoDate(new Date(p.start * 1000)) : null;
        if (day) {
          if (!byDay.has(day)) byDay.set(day, { date: day, cost: 0, volume: 0 });
          const e = byDay.get(day);
          e.cost += pCost;
          e.volume += pVolume;
        }
      }
      byWaba.push({ wabaId: w.wabaId, label: w.label, cost, volume, currency: currency || 'Unknown', byDay: [...byDay.values()] });
    } catch (error) {
      errors.push({ wabaId: w.wabaId, label: w.label, message: error.message });
    }
  }));

  // Totals grouped by currency — never blended across WABAs that bill in different ones.
  const currencyMap = new Map();
  for (const w of byWaba) {
    if (!currencyMap.has(w.currency)) currencyMap.set(w.currency, { currency: w.currency, totalCost: 0, totalVolume: 0 });
    const e = currencyMap.get(w.currency);
    e.totalCost += w.cost;
    e.totalVolume += w.volume;
  }
  const currencyTotals = [...currencyMap.values()]
    .map(e => ({ ...e, costPerMessage: e.totalVolume ? e.totalCost / e.totalVolume : 0 }))
    .sort((a, b) => b.totalCost - a.totalCost);

  // Sales in the same window — every invoice, not just ones tied to WhatsApp outreach, so
  // this is a blunt total-spend-over-total-sales ratio (a rough CAC signal), not a
  // rigorous per-channel attribution model like the Outreach vs Sales report's conversion
  // tracking.
  const salesRow = await env.DB.prepare('SELECT COUNT(*) n FROM sales_invoices WHERE date(date) BETWEEN ?1 AND ?2').bind(from, to).first();
  const salesCount = Number(salesRow?.n) || 0;
  const costPerSaleByCurrency = currencyTotals.map(c => ({ currency: c.currency, costPerSale: salesCount ? c.totalCost / salesCount : 0 }));

  // Trend, also grouped by currency so a chart never sums incompatible totals together.
  const trendByCurrency = new Map();
  for (const w of byWaba) {
    if (!trendByCurrency.has(w.currency)) trendByCurrency.set(w.currency, new Map());
    const dayMap = trendByCurrency.get(w.currency);
    for (const d of w.byDay) {
      if (!dayMap.has(d.date)) dayMap.set(d.date, { date: d.date, cost: 0, volume: 0 });
      const e = dayMap.get(d.date);
      e.cost += d.cost;
      e.volume += d.volume;
    }
  }
  const trend = [...trendByCurrency.entries()].map(([currency, dayMap]) => ({
    currency,
    points: [...dayMap.values()].sort((a, b) => a.date.localeCompare(b.date)),
  }));

  return json({
    from, to,
    currencyTotals,
    salesCount,
    costPerSaleByCurrency,
    byWaba: byWaba.map(w => ({ wabaId: w.wabaId, label: w.label, cost: w.cost, volume: w.volume, currency: w.currency })),
    errors,
    trend,
  });
}
