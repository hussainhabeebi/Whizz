// The bounded Phase-1 set of endpoints that work offline (view/add/edit leads, sales
// invoices, segments, country-language map, conversions) — everything else (sending
// WhatsApp/Telegram/email, Meta templates, the Sales/ERP live pull, Lead Intelligence) is a
// plain pass-through proxy with no local cache/queue at all, because the action itself
// needs a live third-party call no matter where the app runs.
//
// Chatwoot's conversation LIST is the one exception to "live only, no cache": reading it is
// still a live pull (same as everything else here), but it's slow enough — walking every
// page to get an accurate count, across every configured inbox, per status — that a
// transient slowdown or a genuinely offline moment showed a hard "needs an internet
// connection" error with nothing behind it. Caching the last good pull per (status, inbox)
// combination means a slow/failed live attempt falls back to whatever was last loaded
// instead of going blank — the same tradeoff every other syncable resource here already
// makes. Actually sending/assigning a message is still a live-only pass-through below.
//
// Each resource names the GET path(s) it's keyed by for caching, and — for a write — which
// resource key(s) it affects so that resource's cache gets invalidated (online) or flagged
// dirty (offline) once the write lands.
const READABLE = [
  { key: 'me', method: 'GET', test: (p) => p === '/api/me' },
  { key: 'contacts', method: 'GET', test: (p) => p === '/whizz-get-contacts' },
  { key: 'salesStored', method: 'GET', test: (p) => p === '/api/sales-invoices/stored' },
  { key: 'salesCustomers', method: 'GET', test: (p) => p === '/api/sales-invoices/customers' },
  { key: 'salesReport', method: 'GET', test: (p) => p === '/api/sales-invoices/report' },
  { key: 'segments', method: 'GET', test: (p) => p === '/api/audience-segments' },
  { key: 'countryLang', method: 'GET', test: (p) => p === '/api/country-language-map' },
  // Needs the same long (120s) budget proxyPassthrough's live-only calls get, not the
  // short default every other syncable read uses — a short timeout here would make the
  // live attempt fail almost every time (defeating the point of it being "live" at all)
  // and silently serve stale cache forever instead of refreshing when it legitimately can.
  { key: 'conversations', method: 'GET', test: (p) => p === '/api/chatwoot/conversations', timeoutMs: 120000 },
];

const WRITABLE = [
  { test: (p, m) => m === 'POST' && p === '/whizz-update-contact', affects: ['contacts'] },
  { test: (p, m) => m === 'POST' && p === '/whizz-delete-contact', affects: ['contacts'] },
  { test: (p, m) => m === 'POST' && p === '/whizz-bulk-delete-contacts', affects: ['contacts'] },
  { test: (p, m) => m === 'POST' && p === '/api/automation/whizz-save-contact', affects: ['contacts'] },
  { test: (p, m) => m === 'POST' && p === '/whizz-mark-conversion', affects: ['contacts'] },
  { test: (p, m) => m === 'POST' && p === '/api/sales-invoices/match', affects: ['salesCustomers', 'salesReport'] },
  { test: (p, m) => m === 'POST' && p === '/api/sales-invoices/import', affects: ['salesStored', 'salesCustomers', 'salesReport'] },
  { test: (p, m) => m === 'POST' && p === '/api/audience-segments', affects: ['segments'] },
  { test: (p, m) => m === 'DELETE' && /^\/api\/audience-segments\/\d+$/.test(p), affects: ['segments'] },
  { test: (p, m) => m === 'POST' && p === '/api/country-language-map', affects: ['countryLang'] },
  { test: (p, m) => m === 'DELETE' && p.startsWith('/api/country-language-map/'), affects: ['countryLang'] },
];

function matchRead(pathname, method) {
  return READABLE.find((r) => r.method === method && r.test(pathname)) || null;
}
function matchWrite(pathname, method) {
  return WRITABLE.find((w) => w.test(pathname, method)) || null;
}

module.exports = { matchRead, matchWrite };
