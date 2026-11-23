import { handleGetContacts } from './routes/getContacts.js';
import { handleUpdateContact } from './routes/updateContact.js';
import { handleDetectCountry, handleBulkDetectCountry } from './routes/detectCountry.js';
import { handleDeleteContact, handleBulkDeleteContacts } from './routes/deleteContact.js';
import { handleMarkConversion } from './routes/markConversion.js';
import { handleGetConversionStats } from './routes/getConversionStats.js';
import { handleGetEnquiries } from './routes/getEnquiries.js';
import { handleAppendMemory } from './routes/appendMemory.js';
import { handleMe, handleUsers, handleCreateUser, handleUpdateUser, handleDeleteUser, handleResetUserAccess, handleSyncUserAccess } from './routes/users.js';
import { handleAutomation } from './routes/automation.js';
import { handleConversationAssignment } from './routes/conversationAssignments.js';
import { handleIFABookingCreate, handleIFABookingList } from './routes/ifaBookings.js';
import { handleLeadIntelligence } from './routes/leadIntelligence.js';
import { handleChatwootMeta, handleGetChatwootSettings, handleSaveChatwootSettings, handleAddChatwootInbox, handleUpdateChatwootInbox, handleDeleteChatwootInbox, handleChatwootConversations, handleChatwootMessages, handleChatwootSendMessage, handleChatwootDeleteMessage, handleSendTimeSuggestion } from './routes/chatwoot.js';
import { handleGetMetaSettings, handleSaveMetaSettings, handleListMetaTemplates, handleCreateMetaTemplate, handleDeleteMetaTemplate } from './routes/metaTemplates.js';
import { handleSendCampaignMeta, handleSendTemplateMessageMeta, handleListHealthPreview } from './routes/campaignSend.js';
import { handleTeamActivityReport, handleInboxActivityReport } from './routes/teamActivity.js';
import { handleListAudienceSegments, handleCreateAudienceSegment, handleDeleteAudienceSegment } from './routes/audienceSegments.js';
import { handleListOptOuts, handleAddOptOut, handleRemoveOptOut, handleCheckOptOut } from './routes/optOuts.js';
import { handleListCountryLanguageMap, handleSetCountryLanguageMap, handleDeleteCountryLanguageMap } from './routes/countryLanguage.js';
import { handleMetaWebhookVerify, handleMetaWebhookEvent, handleGetDeliveryStatuses } from './routes/metaWebhook.js';
import { handleCreateStagedRun, handleListStagedRuns, handlePauseStagedRun, handleResumeStagedRun, handleCancelStagedRun, processStagedCampaignRuns } from './routes/stagedCampaigns.js';
import { handleGetTelegramSettings, handleSaveTelegramSettings, handleSetTelegramWebhook, handleTelegramWebhookEvent, handleListTelegramOptOuts, handleAddTelegramOptOut, handleRemoveTelegramOptOut, handleTelegramAudiencePreview, handleGetTelegramBotUsername, handleSendTelegramCampaign, handleListTelegramLeads, handleCreateTelegramLead, handleUpdateTelegramLead, handleDeleteTelegramLead, handleImportTelegramLeadsFromCrm, handleGenerateTelegramInviteLink, handleListTelegramConversations, handleGetTelegramConversationMessages } from './routes/telegramBot.js';
import { handleGetEmailSettings, handleSaveEmailSettings, handleListEmailTemplates, handleCreateEmailTemplate, handleDeleteEmailTemplate, handlePreviewEmailAudience, handleSendEmailCampaign, handleListEmailCampaigns, handleGetEmailCampaignDetail, handleListEmailOptOuts, handleAddEmailOptOut, handleRemoveEmailOptOut, handleEmailUnsubscribe, handleResendWebhookEvent } from './routes/emailCampaigns.js';
import { handleGetSalesInvoiceSettings, handleSaveSalesInvoiceSettings, handleListSalesInvoices, handleImportSalesInvoices, handleListStoredSalesInvoices, handleListSalesCustomers, handleSaveSalesCustomerMatch, handleSalesByLeadReport, handleListSalesImportLog } from './routes/salesInvoices.js';
import { handleOutreachVsSalesReport } from './routes/outreachVsSales.js';
import { handleMetaBillingReport } from './routes/metaBilling.js';
import { handleDesktopPairStart, handleDesktopPairClaim, handleDesktopListDevices, handleDesktopRevokeDevice, handleDesktopOtpRequest, handleDesktopOtpVerify, resolveDesktopAuthHeader } from './routes/desktopAuth.js';
import { ensureDatabaseSchema } from './dbSchema.js';

const routes = [
  { method: 'GET', path: '/whizz-get-contacts', handler: handleGetContacts },
  { method: 'POST', path: '/whizz-update-contact', handler: handleUpdateContact },
  { method: 'POST', path: '/whizz-detect-country', handler: handleDetectCountry },
  { method: 'POST', path: '/whizz-bulk-detect-country', handler: handleBulkDetectCountry },
  { method: 'POST', path: '/whizz-delete-contact', handler: handleDeleteContact },
  { method: 'POST', path: '/whizz-bulk-delete-contacts', handler: handleBulkDeleteContacts },
  { method: 'POST', path: '/whizz-mark-conversion', handler: handleMarkConversion },
  { method: 'GET', path: '/api/conversion-stats', handler: handleGetConversionStats },
  { method: 'GET', path: '/whizz-get-enquiries', handler: handleGetEnquiries },
  { method: 'POST', path: '/whizz-append-memory', handler: handleAppendMemory },
  { method: 'GET', path: '/api/me', handler: handleMe },
  { method: 'GET', path: '/api/users', handler: handleUsers },
  { method: 'POST', path: '/api/users', handler: handleCreateUser },
  { method: 'POST', path: '/api/ifa-bookings', handler: handleIFABookingCreate },
  { method: 'GET', path: '/api/ifa-bookings', handler: handleIFABookingList },
  { method: 'GET', path: '/api/chatwoot/meta', handler: handleChatwootMeta },
  { method: 'GET', path: '/api/chatwoot/settings', handler: handleGetChatwootSettings },
  { method: 'POST', path: '/api/chatwoot/settings', handler: handleSaveChatwootSettings },
  { method: 'POST', path: '/api/chatwoot/inboxes', handler: handleAddChatwootInbox },
  { method: 'GET', path: '/api/chatwoot/conversations', handler: handleChatwootConversations },
  { method: 'POST', path: '/api/campaigns/send-template', handler: handleSendTemplateMessageMeta },
  { method: 'GET', path: '/api/meta-templates/settings', handler: handleGetMetaSettings },
  { method: 'POST', path: '/api/meta-templates/settings', handler: handleSaveMetaSettings },
  { method: 'GET', path: '/api/meta-templates', handler: handleListMetaTemplates },
  { method: 'POST', path: '/api/meta-templates', handler: handleCreateMetaTemplate },
  { method: 'POST', path: '/api/meta-templates/delete', handler: handleDeleteMetaTemplate },
  { method: 'POST', path: '/api/campaigns/send', handler: handleSendCampaignMeta },
  { method: 'GET', path: '/api/reports/team-activity', handler: handleTeamActivityReport },
  { method: 'GET', path: '/api/reports/inbox-activity', handler: handleInboxActivityReport },
  { method: 'GET', path: '/api/audience-segments', handler: handleListAudienceSegments },
  { method: 'POST', path: '/api/audience-segments', handler: handleCreateAudienceSegment },
  { method: 'GET', path: '/api/opt-outs', handler: handleListOptOuts },
  { method: 'POST', path: '/api/opt-outs', handler: handleAddOptOut },
  { method: 'GET', path: '/api/opt-outs/check', handler: handleCheckOptOut },
  { method: 'POST', path: '/api/campaigns/list-health', handler: handleListHealthPreview },
  { method: 'GET', path: '/api/country-language-map', handler: handleListCountryLanguageMap },
  { method: 'POST', path: '/api/country-language-map', handler: handleSetCountryLanguageMap },
  { method: 'POST', path: '/api/campaigns/delivery-status', handler: handleGetDeliveryStatuses },
  { method: 'GET', path: '/api/chatwoot/send-time-suggestion', handler: handleSendTimeSuggestion },
  { method: 'GET', path: '/api/staged-campaigns', handler: handleListStagedRuns },
  { method: 'POST', path: '/api/staged-campaigns', handler: handleCreateStagedRun },
  { method: 'GET', path: '/api/telegram/settings', handler: handleGetTelegramSettings },
  { method: 'POST', path: '/api/telegram/settings', handler: handleSaveTelegramSettings },
  { method: 'POST', path: '/api/telegram/set-webhook', handler: handleSetTelegramWebhook },
  { method: 'GET', path: '/api/telegram/opt-outs', handler: handleListTelegramOptOuts },
  { method: 'POST', path: '/api/telegram/opt-outs', handler: handleAddTelegramOptOut },
  { method: 'POST', path: '/api/telegram/audience-preview', handler: handleTelegramAudiencePreview },
  { method: 'POST', path: '/api/telegram/send', handler: handleSendTelegramCampaign },
  { method: 'GET', path: '/api/telegram/bot-username', handler: handleGetTelegramBotUsername },
  { method: 'GET', path: '/api/telegram/leads', handler: handleListTelegramLeads },
  { method: 'POST', path: '/api/telegram/leads', handler: handleCreateTelegramLead },
  { method: 'POST', path: '/api/telegram/leads/import-from-crm', handler: handleImportTelegramLeadsFromCrm },
  { method: 'GET', path: '/api/telegram/conversations', handler: handleListTelegramConversations },
  { method: 'GET', path: '/api/email/settings', handler: handleGetEmailSettings },
  { method: 'POST', path: '/api/email/settings', handler: handleSaveEmailSettings },
  { method: 'GET', path: '/api/email/templates', handler: handleListEmailTemplates },
  { method: 'POST', path: '/api/email/templates', handler: handleCreateEmailTemplate },
  { method: 'POST', path: '/api/email/audience-preview', handler: handlePreviewEmailAudience },
  { method: 'POST', path: '/api/email/campaigns', handler: handleSendEmailCampaign },
  { method: 'GET', path: '/api/email/campaigns', handler: handleListEmailCampaigns },
  { method: 'GET', path: '/api/email/opt-outs', handler: handleListEmailOptOuts },
  { method: 'POST', path: '/api/email/opt-outs', handler: handleAddEmailOptOut },
  { method: 'GET', path: '/api/sales-invoices/settings', handler: handleGetSalesInvoiceSettings },
  { method: 'POST', path: '/api/sales-invoices/settings', handler: handleSaveSalesInvoiceSettings },
  { method: 'GET', path: '/api/sales-invoices', handler: handleListSalesInvoices },
  { method: 'POST', path: '/api/sales-invoices/import', handler: handleImportSalesInvoices },
  { method: 'GET', path: '/api/sales-invoices/stored', handler: handleListStoredSalesInvoices },
  { method: 'GET', path: '/api/sales-invoices/customers', handler: handleListSalesCustomers },
  { method: 'POST', path: '/api/sales-invoices/match', handler: handleSaveSalesCustomerMatch },
  { method: 'GET', path: '/api/sales-invoices/report', handler: handleSalesByLeadReport },
  { method: 'GET', path: '/api/reports/outreach-vs-sales', handler: handleOutreachVsSalesReport },
  { method: 'GET', path: '/api/reports/meta-billing', handler: handleMetaBillingReport },
  { method: 'GET', path: '/api/sales-invoices/import-log', handler: handleListSalesImportLog },
  { method: 'POST', path: '/api/desktop/pair/start', handler: handleDesktopPairStart },
  { method: 'POST', path: '/api/desktop/pair/claim', handler: handleDesktopPairClaim },
  { method: 'GET', path: '/api/desktop/devices', handler: handleDesktopListDevices },
  { method: 'POST', path: '/api/desktop/revoke', handler: handleDesktopRevokeDevice },
  { method: 'POST', path: '/api/desktop/otp/request', handler: handleDesktopOtpRequest },
  { method: 'POST', path: '/api/desktop/otp/verify', handler: handleDesktopOtpVerify },
];

async function leadActor(request, env) {
  const email = (request.headers.get('Cf-Access-Authenticated-User-Email') || '').trim().toLowerCase();
  if (!email) return null;
  return env.DB.prepare('SELECT email,name,role,teamId FROM users WHERE email=?').bind(email).first();
}
async function requireLeadRole(request, env, adminOnly = false) {
  const actor = await leadActor(request, env);
  if (!actor) return { error: Response.json({ error: 'User is not provisioned in Whizz.' }, { status: 403 }) };
  if (adminOnly && actor.role !== 'Administrator') return { error: Response.json({ error: 'Administrator access required.' }, { status: 403 }) };
  if (!adminOnly && !['Administrator','Manager','Sales'].includes(actor.role)) return { error: Response.json({ error: 'Lead Intelligence access denied.' }, { status: 403 }) };
  return { actor };
}

const LEADS_TABLE_INLINE = `<script>
(()=>{
const style=document.createElement('style');
style.textContent=\`
#page-leads #leads-groups.leads-list-mode{display:block!important}
#page-leads .leads-list-wrap{overflow:auto;border:1px solid var(--border);border-radius:12px;background:var(--bg2)}
#page-leads .leads-list-table{width:100%;min-width:720px;border-collapse:collapse;font-size:12px}
#page-leads .leads-list-table th{padding:10px 14px;background:var(--bg3);border-bottom:1px solid var(--border2);color:var(--text3);font-size:10px;text-transform:uppercase;letter-spacing:.06em;text-align:left}
#page-leads .leads-list-table td{padding:11px 14px;border-bottom:1px solid var(--border);vertical-align:middle}
#page-leads .leads-list-table tbody tr{cursor:pointer}
#page-leads .leads-list-table tbody tr:hover{background:var(--accent-dim)}
#page-leads .leads-list-table tbody tr:last-child td{border-bottom:0}
#page-leads .leads-list-table th:nth-child(4),#page-leads .leads-list-table td:nth-child(4){text-align:right}
#page-leads .lead-list-platform{color:var(--accent);font-weight:700}
#page-leads .lead-list-count{font:700 17px var(--font-display);color:var(--text)}
#page-leads .lead-list-trend{display:inline-flex;padding:3px 8px;border-radius:999px;font-size:10px;font-weight:700}
#page-leads .lead-list-trend.up{background:var(--green-dim);color:var(--green)}
#page-leads .lead-list-trend.down{background:var(--red-dim);color:var(--red)}
#page-leads .lead-list-trend.stable{background:var(--bg4);color:var(--text2)}
#page-leads .lead-list-view{border:1px solid var(--border2);background:var(--bg2);color:var(--text2);border-radius:7px;padding:5px 11px;font:600 11px var(--font);cursor:pointer}
#page-leads .lead-list-view:hover{border-color:var(--accent);color:var(--accent);background:var(--accent-dim)}
\`;
document.head.appendChild(style);
const esc=s=>String(s??'').replace(/[&<>\"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c]));
function convert(){
 const box=document.getElementById('leads-groups');
 if(!box||box.querySelector('.leads-list-table'))return;
 const cards=[...box.querySelectorAll(':scope > .group-card')];
 if(!cards.length)return;
 const data=cards.map(card=>({
   platform:card.querySelector('.g-platform')?.textContent?.trim()||'',
   country:card.querySelector('.g-country')?.textContent?.trim()||'',
   brand:card.querySelector('.g-brand')?.getAttribute('title')||card.querySelector('.g-brand')?.textContent?.trim()||'',
   count:card.querySelector('.g-count')?.textContent?.trim()||'0',
   trend:card.querySelector('.g-trend')?.textContent?.trim()||'→ 0%',
   cls:card.querySelector('.g-trend')?.classList.contains('up')?'up':card.querySelector('.g-trend')?.classList.contains('down')?'down':'stable'
 }));
 box.classList.add('leads-list-mode');
 box.innerHTML='<div class="leads-list-wrap"><table class="leads-list-table"><thead><tr><th>Platform</th><th>Region</th><th>Brand</th><th>Leads</th><th>Trend</th><th style="text-align:right">Action</th></tr></thead><tbody>'+data.map((r,i)=>'<tr data-i="'+i+'"><td><span class="lead-list-platform">'+esc(r.platform)+'</span></td><td>'+esc(r.country)+'</td><td>'+esc(r.brand)+'</td><td><span class="lead-list-count">'+esc(r.count)+'</span></td><td><span class="lead-list-trend '+r.cls+'">'+esc(r.trend)+'</span></td><td style="text-align:right"><button type="button" class="lead-list-view">View</button></td></tr>').join('')+'</tbody></table></div>';
 box.querySelectorAll('tbody tr').forEach(tr=>{
   const i=Number(tr.dataset.i),original=cards[i];
   const run=()=>{ if(original&&typeof original.onclick==='function') original.onclick.call(original,new MouseEvent('click',{bubbles:true})); else original?.click(); };
   tr.addEventListener('click',e=>{if(e.target.closest('button'))return;run();});
   tr.querySelector('button')?.addEventListener('click',e=>{e.stopPropagation();run();});
 });
}
const observer=new MutationObserver(()=>convert());
observer.observe(document.body,{childList:true,subtree:true});
setTimeout(convert,50);
})();
</script>`;

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/whizz-')) {
      try { await ensureDatabaseSchema(env); }
      catch (err) { return Response.json({ error: `D1 schema repair failed: ${err.message}` }, { status: 503 }); }
      // Widens identity before anything below reads the Access header: a browser's real
      // Cloudflare Access header passes through untouched, while a paired desktop app's
      // Bearer token (which Access never sees) is resolved to that same header here, once,
      // so every route handler downstream keeps working completely unchanged either way.
      request = await resolveDesktopAuthHeader(request, env);
    }

    if (url.pathname === '/api/lead-intelligence/callback' && request.method === 'POST') {
      try { return await handleLeadIntelligence(request, env, 'callback'); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }

    // Meta calls this directly — no Cf-Access-Authenticated-User-Email header, so it's
    // handled before anything else that assumes a logged-in Whizz user. Requires a
    // Cloudflare Access bypass policy for this exact path (see worker/routes/metaWebhook.js).
    if (url.pathname === '/api/webhooks/meta' && request.method === 'GET') {
      try { return await handleMetaWebhookVerify(request, env); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    if (url.pathname === '/api/webhooks/meta' && request.method === 'POST') {
      try { return await handleMetaWebhookEvent(request, env); }
      catch (err) { return Response.json({ received: true }); }
    }

    // Telegram calls this directly — same Cloudflare Access bypass requirement as the Meta
    // webhook above (see worker/routes/telegramBot.js), but authenticated via the
    // X-Telegram-Bot-Api-Secret-Token header instead of a verify-token handshake.
    if (url.pathname === '/api/webhooks/telegram' && request.method === 'POST') {
      try { return await handleTelegramWebhookEvent(request, env); }
      catch (err) { return Response.json({ received: true }); }
    }

    // Resend calls this directly — same Cloudflare Access bypass requirement as the Meta/
    // Telegram webhooks above, authenticated via Svix's signed-header scheme instead of a
    // verify-token handshake (see worker/routes/emailCampaigns.js).
    if (url.pathname === '/api/webhooks/resend' && request.method === 'POST') {
      try { return await handleResendWebhookEvent(request, env); }
      catch (err) { return Response.json({ received: true }); }
    }

    // The unsubscribe link in a campaign email is clicked by someone who, by definition,
    // is not necessarily logged into Whizz — same Cloudflare Access bypass requirement,
    // verified instead via its own signed token (worker/routes/emailCampaigns.js).
    if (url.pathname === '/api/email/unsubscribe' && request.method === 'GET') {
      try { return await handleEmailUnsubscribe(request, env); }
      catch (err) { return new Response(err.message, { status: 500 }); }
    }

    if (url.pathname.startsWith('/api/lead-intelligence/')) {
      const adminOnly = request.method === 'PUT' || url.pathname.includes('/run/') || url.pathname === '/api/lead-intelligence/import' || url.pathname === '/api/lead-intelligence/sources';
      const access = await requireLeadRole(request, env, adminOnly);
      if (access.error) return access.error;
      const leadSourceMatch = url.pathname.match(/^\/api\/lead-intelligence\/sources\/([a-z0-9-]+)$/i);
      if (leadSourceMatch && request.method === 'PUT') {
        try { return await handleLeadIntelligence(request, env, 'source', leadSourceMatch[1]); }
        catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
      }
      const leadRunMatch = url.pathname.match(/^\/api\/lead-intelligence\/run\/([a-z0-9-]+)$/i);
      if (leadRunMatch && request.method === 'POST') {
        try { return await handleLeadIntelligence(request, env, 'run', leadRunMatch[1]); }
        catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
      }
      const leadPromoteMatch = url.pathname.match(/^\/api\/lead-intelligence\/prospects\/(\d+)\/promote$/);
      if (leadPromoteMatch && request.method === 'POST') {
        try {
          const body = JSON.stringify({ ownerEmail: access.actor.email });
          const forwarded = new Request(request.url, { method:'POST', headers:request.headers, body });
          return await handleLeadIntelligence(forwarded, env, 'promote', leadPromoteMatch[1]);
        } catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
      }
      if (url.pathname === '/api/lead-intelligence/sources' && request.method === 'GET') {
        try { return await handleLeadIntelligence(request, env, 'sources'); }
        catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
      }
      if (url.pathname === '/api/lead-intelligence/prospects' && request.method === 'GET') {
        try { return await handleLeadIntelligence(request, env, 'prospects'); }
        catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
      }
      if (url.pathname === '/api/lead-intelligence/import' && request.method === 'POST') {
        try { return await handleLeadIntelligence(request, env, 'import'); }
        catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
      }
      if (url.pathname === '/api/lead-intelligence/enrich-social' && request.method === 'POST') {
        try { return await handleLeadIntelligence(request, env, 'enrichSocial'); }
        catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
      }
      if (url.pathname === '/api/lead-intelligence/enrich-social-search' && request.method === 'POST') {
        try { return await handleLeadIntelligence(request, env, 'enrichSocialSearch'); }
        catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
      }
      if (url.pathname === '/api/lead-intelligence/enrich-contact-person' && request.method === 'POST') {
        try { return await handleLeadIntelligence(request, env, 'enrichContactPerson'); }
        catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
      }
      if (url.pathname === '/api/lead-intelligence/search-company' && request.method === 'POST') {
        try { return await handleLeadIntelligence(request, env, 'searchCompany'); }
        catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
      }
      if (url.pathname === '/api/lead-intelligence/enrich-business-directory' && request.method === 'POST') {
        try { return await handleLeadIntelligence(request, env, 'enrichBusinessDirectory'); }
        catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
      }
      if (url.pathname === '/api/lead-intelligence/resolve-volza' && request.method === 'POST') {
        try { return await handleLeadIntelligence(request, env, 'resolveVolza'); }
        catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
      }
      if (url.pathname === '/api/lead-intelligence/check-existing' && request.method === 'POST') {
        try { return await handleLeadIntelligence(request, env, 'checkExisting'); }
        catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
      }
    }

    const automationMatch = url.pathname.match(/^\/api\/automation\/([a-z0-9-]+)$/i);
    if (automationMatch) {
      try { return await handleAutomation(request, env, automationMatch[1]); }
      catch (err) { return Response.json({ error: err.message }, { status: 502 }); }
    }
    const assignmentMatch = url.pathname.match(/^\/api\/conversation-assignments\/([^/]+)$/);
    if (assignmentMatch && request.method === 'PUT') {
      try { return await handleConversationAssignment(request, env, decodeURIComponent(assignmentMatch[1])); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const chatwootMessageMatch = url.pathname.match(/^\/api\/chatwoot\/conversations\/([^/]+)\/messages\/([^/]+)$/);
    if (chatwootMessageMatch && request.method === 'DELETE') {
      try { return await handleChatwootDeleteMessage(request, env, decodeURIComponent(chatwootMessageMatch[1]), decodeURIComponent(chatwootMessageMatch[2])); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const chatwootMessagesMatch = url.pathname.match(/^\/api\/chatwoot\/conversations\/([^/]+)\/messages$/);
    if (chatwootMessagesMatch) {
      try {
        if (request.method === 'GET') return await handleChatwootMessages(request, env, decodeURIComponent(chatwootMessagesMatch[1]));
        if (request.method === 'POST') return await handleChatwootSendMessage(request, env, decodeURIComponent(chatwootMessagesMatch[1]));
      } catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const chatwootInboxMatch = url.pathname.match(/^\/api\/chatwoot\/inboxes\/(\d+)$/);
    if (chatwootInboxMatch && request.method === 'DELETE') {
      try { return await handleDeleteChatwootInbox(request, env, Number(chatwootInboxMatch[1])); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    if (chatwootInboxMatch && request.method === 'PUT') {
      try { return await handleUpdateChatwootInbox(request, env, Number(chatwootInboxMatch[1])); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const audienceSegmentMatch = url.pathname.match(/^\/api\/audience-segments\/(\d+)$/);
    if (audienceSegmentMatch && request.method === 'DELETE') {
      try { return await handleDeleteAudienceSegment(request, env, Number(audienceSegmentMatch[1])); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const optOutMatch = url.pathname.match(/^\/api\/opt-outs\/([^/]+)$/);
    if (optOutMatch && request.method === 'DELETE') {
      try { return await handleRemoveOptOut(request, env, decodeURIComponent(optOutMatch[1])); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const countryLangMatch = url.pathname.match(/^\/api\/country-language-map\/([^/]+)$/);
    if (countryLangMatch && request.method === 'DELETE') {
      try { return await handleDeleteCountryLanguageMap(request, env, countryLangMatch[1]); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const telegramOptOutMatch = url.pathname.match(/^\/api\/telegram\/opt-outs\/([^/]+)$/);
    if (telegramOptOutMatch && request.method === 'DELETE') {
      try { return await handleRemoveTelegramOptOut(request, env, telegramOptOutMatch[1]); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const telegramInviteMatch = url.pathname.match(/^\/api\/telegram\/leads\/(\d+)\/invite-link$/);
    if (telegramInviteMatch && request.method === 'GET') {
      try { return await handleGenerateTelegramInviteLink(request, env, Number(telegramInviteMatch[1])); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const telegramLeadMatch = url.pathname.match(/^\/api\/telegram\/leads\/(\d+)$/);
    if (telegramLeadMatch) {
      try {
        if (request.method === 'PUT') return await handleUpdateTelegramLead(request, env, Number(telegramLeadMatch[1]));
        if (request.method === 'DELETE') return await handleDeleteTelegramLead(request, env, Number(telegramLeadMatch[1]));
      } catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const telegramConvMessagesMatch = url.pathname.match(/^\/api\/telegram\/conversations\/([^/]+)\/messages$/);
    if (telegramConvMessagesMatch && request.method === 'GET') {
      try { return await handleGetTelegramConversationMessages(request, env, decodeURIComponent(telegramConvMessagesMatch[1])); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const emailTemplateMatch = url.pathname.match(/^\/api\/email\/templates\/(\d+)$/);
    if (emailTemplateMatch && request.method === 'DELETE') {
      try { return await handleDeleteEmailTemplate(request, env, Number(emailTemplateMatch[1])); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const emailCampaignMatch = url.pathname.match(/^\/api\/email\/campaigns\/(\d+)$/);
    if (emailCampaignMatch && request.method === 'GET') {
      try { return await handleGetEmailCampaignDetail(request, env, Number(emailCampaignMatch[1])); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const emailOptOutMatch = url.pathname.match(/^\/api\/email\/opt-outs\/([^/]+)$/);
    if (emailOptOutMatch && request.method === 'DELETE') {
      try { return await handleRemoveEmailOptOut(request, env, decodeURIComponent(emailOptOutMatch[1])); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const stagedRunMatch = url.pathname.match(/^\/api\/staged-campaigns\/(\d+)\/(pause|resume|cancel)$/);
    if (stagedRunMatch && request.method === 'POST') {
      try {
        const id = Number(stagedRunMatch[1]);
        if (stagedRunMatch[2] === 'pause') return await handlePauseStagedRun(request, env, id);
        if (stagedRunMatch[2] === 'resume') return await handleResumeStagedRun(request, env, id);
        return await handleCancelStagedRun(request, env, id);
      } catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const userMatch = url.pathname.match(/^\/api\/users\/([^/]+)(?:\/(reset-access|sync-access))?$/);
    if (userMatch) {
      const email = decodeURIComponent(userMatch[1]).trim().toLowerCase();
      try {
        if (request.method === 'PUT' && !userMatch[2]) return await handleUpdateUser(request, env, email);
        if (request.method === 'DELETE' && !userMatch[2]) return await handleDeleteUser(request, env, email);
        if (request.method === 'POST' && userMatch[2] === 'reset-access') return await handleResetUserAccess(request, env, email);
        if (request.method === 'POST' && userMatch[2] === 'sync-access') return await handleSyncUserAccess(request, env, email);
      } catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }
    const route = routes.find(r => r.method === request.method && r.path === url.pathname);
    if (route) {
      try { return await route.handler(request, env); }
      catch (err) { return Response.json({ error: err.message }, { status: 500 }); }
    }

    const assetResponse = await env.ASSETS.fetch(request);
    const contentType = assetResponse.headers.get('content-type') || '';
    if (request.method === 'GET' && contentType.includes('text/html') && (url.pathname === '/' || url.pathname === '/index.html')) {
      const html = await assetResponse.text();
      const injected = html.replace('</body>', `${LEADS_TABLE_INLINE}\n<script src="/js/auto-refresh.js?v=20260826-3"></script>\n</body>`);
      const headers = new Headers(assetResponse.headers);
      headers.delete('content-length');
      headers.set('cache-control', 'no-store, no-cache, must-revalidate');
      return new Response(injected, { status: assetResponse.status, statusText: assetResponse.statusText, headers });
    }
    return assetResponse;
  },

  // Fires on the Cron Trigger set in wrangler.toml's [triggers] — this is what makes
  // staged campaign rollout (worker/routes/stagedCampaigns.js) genuinely time-staged
  // rather than a single Worker invocation pretending to wait between batches. Requires
  // `wrangler deploy` (already part of this repo's `npm run deploy` script) to pick up a
  // new or changed [triggers] block — editing wrangler.toml alone doesn't activate it.
  async scheduled(event, env, ctx) {
    await ensureDatabaseSchema(env);
    await processStagedCampaignRuns(env);
  },
};