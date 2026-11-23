// ── Reports → Outreach vs Sales ──
// Crosses WhatsApp (normal + staged) and email outreach against sales invoices for a
// date range. Honest about what's real: WhatsApp per-lead/segment attribution only
// exists for sends made after outreach_log shipped (worker/dbSchema.js) — nothing
// retroactive. Email has always had full per-recipient history via email_sends.
// "Converted" means the contact has ANY recorded sales invoice ever, not necessarily
// within the selected date range — a sale often lands well after the outreach that led
// to it, and requiring both to land in the same window would undercount real
// conversions (this is a deliberate choice, not an oversight).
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
  const from = new Date(to.getTime() - 29 * 86400000); // last 30 days, inclusive of today
  return { from: isoDate(from), to: isoDate(to) };
}
function matchesFilter(value, filter) { return filter === 'ALL' || String(value || '').toLowerCase() === filter.toLowerCase(); }

// Monday of the week containing `dateStr` — same convention as teamActivity.js's
// mondayOf(), reused so a "weekly" bucket here lines up with every other weekly report.
function mondayOf(dateStr) {
  const d = new Date(dateStr);
  const dayIndex = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dayIndex);
  return isoDate(d);
}

// Actions logUserActivity() records on every send path (campaignSend.js / stagedCampaigns.js
// / emailCampaigns.js) — this is the TRUE total volume, tracked since long before
// outreach_log existed and with no gap in coverage, unlike the per-contact tables below.
// It has no brand column though, so it can only answer "how many were sent", never "to
// which brand's contacts" — that's exactly the tradeoff: when no brand filter is applied,
// this is what "Outreach Sent" should mean (total sent = Email + WhatsApp + Staged,
// reconciling with the pre-existing WhatsApp Number Activity report); the moment a brand
// filter narrows the view, there's no way to honor it from this table, so the per-contact
// tables (attributed, but only complete since outreach_log shipped) take over instead.
const WHATSAPP_ACTIONS = ['campaign_sent', 'template_sent', 'staged_campaign_batch'];
const EMAIL_ACTIONS = ['email_campaign_sent'];
async function fetchAggregateOutreachByDay(env, from, to, platform) {
  const actions = platform === 'WhatsApp' ? WHATSAPP_ACTIONS : platform === 'Email' ? EMAIL_ACTIONS : [...WHATSAPP_ACTIONS, ...EMAIL_ACTIONS];
  const placeholders = actions.map((_, i) => `?${i + 3}`).join(',');
  const result = await env.DB.prepare(`
    SELECT date(createdAt) day, COALESCE(SUM(count),0) total
    FROM user_activity_log
    WHERE date(createdAt) BETWEEN ?1 AND ?2 AND action IN (${placeholders})
    GROUP BY day
  `).bind(from, to, ...actions).all();
  return result.results || [];
}

// Shared by the main (user-selectable) range and the fixed last-30-days new-account
// window below — same two queries, different date bounds.
async function fetchOutreachRaw(env, from, to, brand, platform) {
  const [waResult, emailResult] = await Promise.all([
    env.DB.prepare(`
      SELECT o.contactId contactId, o.platform platform, o.campaignType campaignType, o.sentAt sentAt,
        c.brand brand, c.contactName contactName
      FROM outreach_log o JOIN contacts c ON c.id = o.contactId
      WHERE date(o.sentAt) BETWEEN ?1 AND ?2
    `).bind(from, to).all(),
    env.DB.prepare(`
      SELECT es.contactId contactId, es.createdAt sentAt, c.brand brand, c.contactName contactName
      FROM email_sends es JOIN contacts c ON c.id = es.contactId
      WHERE es.contactId IS NOT NULL AND date(es.createdAt) BETWEEN ?1 AND ?2
    `).bind(from, to).all(),
  ]);
  return [
    ...(waResult.results || []).map(r => ({ ...r, platform: r.platform || 'WhatsApp' })),
    ...(emailResult.results || []).map(r => ({ ...r, platform: 'Email', campaignType: 'email' })),
  ].filter(r => matchesFilter(r.brand, brand) && matchesFilter(r.platform, platform));
}

export async function handleOutreachVsSalesReport(request, env) {
  const user = await currentUser(request, env);
  if (!requireAdminOrManager(user)) return json({ error: 'Manager or Administrator access required.' }, 403);

  const url = new URL(request.url);
  const defaults = defaultRange();
  const from = (url.searchParams.get('from') || defaults.from).slice(0, 10);
  const to = (url.searchParams.get('to') || defaults.to).slice(0, 10);
  const brand = (url.searchParams.get('brand') || 'ALL').trim() || 'ALL';
  const platform = (url.searchParams.get('platform') || 'ALL').trim() || 'ALL';
  const rangeDays = Math.max(1, Math.round((new Date(`${to}T00:00:00Z`) - new Date(`${from}T00:00:00Z`)) / 86400000) + 1);
  const granularity = rangeDays > 31 ? 'weekly' : 'daily';
  const bucketOf = (dateStr) => (granularity === 'weekly' ? mondayOf(dateStr) : String(dateStr).slice(0, 10));

  const today = new Date();
  const last30From = isoDate(new Date(today.getTime() - 29 * 86400000));
  const last30To = isoDate(today);
  const threeMonthsAgo = isoDate(new Date(today.getTime() - 89 * 86400000));

  const useAggregateTotals = brand === 'ALL';
  const [outreachRaw, last30OutreachRaw, salesResult, aggregateDayRows, aggregateLast30DayRows] = await Promise.all([
    fetchOutreachRaw(env, from, to, brand, platform),
    fetchOutreachRaw(env, last30From, last30To, brand, platform),
    // Unconditional — every sale, ever — same pattern handleSalesByLeadReport already
    // uses; the date range is applied in JS below (needed three ways: bounded to the
    // report window, unbounded for the "any sale ever" conversion check, and to find each
    // customer's very first invoice ever for the new-account classification below).
    env.DB.prepare(`
      SELECT i.invoiceRef invoiceRef, i.date date, i.invoiceAmount invoiceAmount, i.customerName customerName,
        m.contactId contactId, c.brand brand
      FROM sales_invoices i
      LEFT JOIN sales_customer_matches m ON m.customerName = i.customerName
      LEFT JOIN contacts c ON c.id = m.contactId
    `).all(),
    useAggregateTotals ? fetchAggregateOutreachByDay(env, from, to, platform) : Promise.resolve([]),
    useAggregateTotals ? fetchAggregateOutreachByDay(env, last30From, last30To, platform) : Promise.resolve([]),
  ]);

  const allSales = salesResult.results || [];
  const totalOutreachCount = useAggregateTotals
    ? aggregateDayRows.reduce((s, r) => s + (Number(r.total) || 0), 0)
    : outreachRaw.length;
  const totalLast30OutreachCount = useAggregateTotals
    ? aggregateLast30DayRows.reduce((s, r) => s + (Number(r.total) || 0), 0)
    : last30OutreachRaw.length;
  const salesInRange = allSales.filter(r => r.date && r.date.slice(0, 10) >= from && r.date.slice(0, 10) <= to && matchesFilter(r.brand, brand));

  // ── Summary ──
  const contactsReached = new Set(outreachRaw.map(r => r.contactId));
  const salesByContact = new Map(); // contactId -> { invoiceCount, totalAmount, firstDate }
  for (const r of allSales) {
    if (r.contactId == null) continue;
    if (!salesByContact.has(r.contactId)) salesByContact.set(r.contactId, { invoiceCount: 0, totalAmount: 0, firstDate: null });
    const e = salesByContact.get(r.contactId);
    e.invoiceCount++;
    e.totalAmount += Number(r.invoiceAmount) || 0;
    if (!e.firstDate || r.date < e.firstDate) e.firstDate = r.date;
  }
  let convertedCount = 0, convertedValue = 0;
  for (const id of contactsReached) {
    const s = salesByContact.get(id);
    if (s) { convertedCount++; convertedValue += s.totalAmount; }
  }
  const summary = {
    from, to, granularity,
    outreachCount: totalOutreachCount,
    // 'total' = true send volume (Email + WhatsApp + Staged) from user_activity_log,
    // reconciling with WhatsApp Number Activity; 'attributed' = per-contact tracking only
    // (since outreach_log shipped), used whenever a brand filter narrows the view since
    // the aggregate log has no brand to filter by.
    outreachSource: useAggregateTotals ? 'total' : 'attributed',
    contactsReached: contactsReached.size,
    salesCount: salesInRange.length,
    salesValue: salesInRange.reduce((s, r) => s + (Number(r.invoiceAmount) || 0), 0),
    convertedContacts: convertedCount,
    convertedValue,
    conversionRate: contactsReached.size ? convertedCount / contactsReached.size : 0,
  };

  // ── Outreach vs New Account Sales (fixed last 30 days, independent of the from/to
  // range above) — a customer counts as a "new account" if their very first invoice ever
  // landed within the last 3 months. This isolates genuine new-customer acquisition from
  // a long-standing repeat buyer placing another order, which the broader "any sale ever"
  // conversion metric above can't tell apart. ──
  const firstInvoiceDateByCustomer = new Map();
  for (const r of allSales) {
    if (!r.date) continue;
    const prev = firstInvoiceDateByCustomer.get(r.customerName);
    if (!prev || r.date < prev) firstInvoiceDateByCustomer.set(r.customerName, r.date);
  }
  const newAccountCustomerNames = new Set(
    [...firstInvoiceDateByCustomer.entries()].filter(([, firstDate]) => firstDate >= threeMonthsAgo).map(([name]) => name)
  );
  // contactId != null restricts this to invoices actually matched to a CRM lead — an
  // invoice whose customerName was never reviewed/matched (see sales_customer_matches)
  // isn't one of "our leads" and shouldn't inflate a count that's meant to answer "how
  // many of our own leads became new customers".
  const newAccountSalesInLast30 = allSales.filter(r =>
    r.date && r.date.slice(0, 10) >= last30From && r.date.slice(0, 10) <= last30To
    && r.contactId != null && newAccountCustomerNames.has(r.customerName) && matchesFilter(r.brand, brand)
  );
  const newAccountContactIds = new Set(newAccountSalesInLast30.map(r => r.contactId));
  const last30ContactsReached = new Set(last30OutreachRaw.map(r => r.contactId));
  let last30NewAccountReached = 0;
  for (const id of last30ContactsReached) if (newAccountContactIds.has(id)) last30NewAccountReached++;
  const newAccountSales = {
    from: last30From, to: last30To, threeMonthWindowStart: threeMonthsAgo,
    outreachCount: totalLast30OutreachCount,
    outreachSource: useAggregateTotals ? 'total' : 'attributed',
    contactsReached: last30ContactsReached.size,
    newAccountCount: newAccountContactIds.size,
    newAccountValue: newAccountSalesInLast30.reduce((s, r) => s + (Number(r.invoiceAmount) || 0), 0),
    newAccountConversionRate: last30ContactsReached.size ? last30NewAccountReached / last30ContactsReached.size : 0,
  };

  // ── By brand/platform — includes each segment's own conversion rate and average sale
  // value (among that segment's own converted contacts), not just raw counts ──
  const segKey = new Map();
  for (const r of outreachRaw) {
    const key = `${r.brand || '(none)'}||${r.platform}`;
    if (!segKey.has(key)) segKey.set(key, { brand: r.brand || '(none)', platform: r.platform, outreachCount: 0, contactsReached: new Set() });
    const e = segKey.get(key);
    e.outreachCount++;
    e.contactsReached.add(r.contactId);
  }
  const bySegment = [...segKey.values()]
    .map(e => {
      let convCount = 0, convValue = 0;
      for (const id of e.contactsReached) {
        const s = salesByContact.get(id);
        if (s) { convCount++; convValue += s.totalAmount; }
      }
      return {
        brand: e.brand, platform: e.platform, outreachCount: e.outreachCount, contactsReached: e.contactsReached.size,
        conversionRate: e.contactsReached.size ? convCount / e.contactsReached.size : 0,
        avgSaleValue: convCount ? convValue / convCount : 0,
      };
    })
    .sort((a, b) => b.outreachCount - a.outreachCount);

  // ── Trend — outreachCount per bucket uses the same source as the summary tile above
  // (true total when unfiltered by brand, attributed-only when a brand filter is set), so
  // the two numbers always reconcile with each other. ──
  const trendMap = new Map();
  if (useAggregateTotals) {
    for (const r of aggregateDayRows) {
      const b = bucketOf(r.day);
      if (!trendMap.has(b)) trendMap.set(b, { bucket: b, outreachCount: 0, salesCount: 0, salesValue: 0 });
      trendMap.get(b).outreachCount += Number(r.total) || 0;
    }
  } else {
    for (const r of outreachRaw) {
      const b = bucketOf(r.sentAt);
      if (!trendMap.has(b)) trendMap.set(b, { bucket: b, outreachCount: 0, salesCount: 0, salesValue: 0 });
      trendMap.get(b).outreachCount++;
    }
  }
  for (const r of salesInRange) {
    const b = bucketOf(r.date);
    if (!trendMap.has(b)) trendMap.set(b, { bucket: b, outreachCount: 0, salesCount: 0, salesValue: 0 });
    const e = trendMap.get(b);
    e.salesCount++;
    e.salesValue += Number(r.invoiceAmount) || 0;
  }
  const trend = [...trendMap.values()].sort((a, b) => a.bucket.localeCompare(b.bucket));

  // ── Per-lead detail ──
  const perContact = new Map();
  for (const r of outreachRaw) {
    if (!perContact.has(r.contactId)) {
      perContact.set(r.contactId, { contactId: r.contactId, contactName: r.contactName, brand: r.brand, platforms: new Set(), outreachCount: 0, lastOutreachAt: null });
    }
    const e = perContact.get(r.contactId);
    e.outreachCount++;
    e.platforms.add(r.platform);
    if (!e.lastOutreachAt || r.sentAt > e.lastOutreachAt) e.lastOutreachAt = r.sentAt;
  }
  const byLead = [...perContact.values()]
    .map(e => {
      const s = salesByContact.get(e.contactId);
      return {
        contactId: e.contactId, contactName: e.contactName, brand: e.brand,
        platforms: [...e.platforms].sort(), outreachCount: e.outreachCount, lastOutreachAt: e.lastOutreachAt,
        salesInvoiceCount: s ? s.invoiceCount : 0, salesValue: s ? s.totalAmount : 0,
        converted: !!s,
      };
    })
    .sort((a, b) => b.outreachCount - a.outreachCount);

  return json({ summary, newAccountSales, bySegment, trend, byLead });
}
