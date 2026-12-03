// ─── MISSIONS DB (project "Treasury Datas"): mission tithes & offerings ───────
// Union reads (and approves) mission data here.
const SUPABASE_URL = 'https://uuxzqpppblrwamevdbbl.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV1eHpxcHBwYmxyd2FtZXZkYmJsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY0MTUsImV4cCI6MjA5NTg5MjQxNX0.5krTDKSbqZE_4Tq5HztObDcqMASTltg_lNGZzK33dLQ';

// ─── UNION DB (project "Treasury User"): union financial data + union users ────
const UNION_URL = 'https://sdutjkcoxogtjqqgqlxf.supabase.co';
const UNION_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNkdXRqa2NveG9ndGpxcWdxbHhmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAzMTY3NTMsImV4cCI6MjA5NTg5Mjc1M30.6PaWS2ODNMrBQQSC4T93LZdXDKerPc1FAXD9sD3Mkpc';

// Union users (login / settings) are in the Union DB.
const USERS_URL = UNION_URL;
const USERS_KEY = UNION_KEY;

const HEADERS = {
  'apikey': SUPABASE_KEY,
  'Authorization': `Bearer ${SUPABASE_KEY}`
};

const UNION_HEADERS = {
  'apikey': UNION_KEY,
  'Authorization': `Bearer ${UNION_KEY}`
};

const USERS_HEADERS = {
  'apikey': USERS_KEY,
  'Authorization': `Bearer ${USERS_KEY}`
};

// ─── IDEMPOTENCY ──────────────────────────────────────────────────────────────
function generateIdempotencyKey(method, url, body) {
  const raw = `${method}:${url}:${body ?? ''}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (Math.imul(31, hash) + raw.charCodeAt(i)) | 0;
  }
  return `${Math.abs(hash).toString(16)}-${Date.now()}`;
}

const _inflight = new Map();

async function supabaseRequest(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const isWrite = method !== 'GET' && method !== 'HEAD';
  const idempotencyKey = generateIdempotencyKey(method, url, options.body);

  const headers = {
    ...(url.startsWith(UNION_URL) ? UNION_HEADERS : HEADERS),
    'Content-Type': 'application/json',
    ...(options.headers || {}),
    ...(isWrite ? { 'Idempotency-Key': idempotencyKey } : {})
  };

  if (!isWrite) {
    if (_inflight.has(url)) return _inflight.get(url);
    const promise = fetch(url, { ...options, headers })
      .then(r => r.json())
      .finally(() => _inflight.delete(url));
    _inflight.set(url, promise);
    return promise;
  }

  const res = await fetch(url, { ...options, headers });
  return res.json();
}

// ─── TITHES & OFFERINGS ───────────────────────────────────────────────────────
async function fetchTithes() {
  return supabaseRequest(
    `${SUPABASE_URL}/rest/v1/tithes?status=eq.confirmed&select=year,month,amount,budget,churches!inner(districts!inner(missions!inner(code,name)))&order=year.asc,month.asc`
  );
}

async function fetchOfferings() {
  return supabaseRequest(
    `${SUPABASE_URL}/rest/v1/offerings?status=eq.confirmed&select=year,month,amount,budget,churches!inner(districts!inner(missions!inner(code,name)))&order=year.asc,month.asc`
  );
}

async function fetchTithesByMission(missionCode, year) {
  return supabaseRequest(
    `${SUPABASE_URL}/rest/v1/tithes?status=eq.confirmed&select=month,amount,budget,churches!inner(districts!inner(missions!inner(code)))&churches.districts.missions.code=eq.${missionCode}&year=eq.${year}&order=month.asc`
  );
}

async function fetchOfferingsByMission(missionCode, year) {
  return supabaseRequest(
    `${SUPABASE_URL}/rest/v1/offerings?status=eq.confirmed&select=month,amount,budget,churches!inner(districts!inner(missions!inner(code)))&churches.districts.missions.code=eq.${missionCode}&year=eq.${year}&order=month.asc`
  );
}

async function fetchTithesByCode(code) {
  return supabaseRequest(
    `${SUPABASE_URL}/rest/v1/tithes?status=eq.confirmed&select=year,month,amount,budget,churches!inner(districts!inner(missions!inner(code)))&churches.districts.missions.code=eq.${code}&order=year.asc,month.asc`
  );
}

async function fetchOfferingsByCode(code) {
  return supabaseRequest(
    `${SUPABASE_URL}/rest/v1/offerings?status=eq.confirmed&select=year,month,amount,budget,churches!inner(districts!inner(missions!inner(code)))&churches.districts.missions.code=eq.${code}&order=year.asc,month.asc`
  );
}

// ─── DUP TABLES (dup-tithes, dup-offerings, dup-mission) ─────────────────────
async function fetchDupTithes() {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/dup_tithes?status=eq.confirmed&select=year,month,amount,budget,mission_code&order=year.asc,month.asc`
  );
}

async function fetchDupOfferings() {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/dup_offerings?status=eq.confirmed&select=year,month,amount,budget,mission_code&order=year.asc,month.asc`
  );
}

async function fetchDupTithesByCode(code) {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/dup_tithes?status=eq.confirmed&mission_code=eq.${code}&select=year,month,amount,budget,mission_code&order=year.asc,month.asc`
  );
}

async function fetchDupOfferingsByCode(code) {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/dup_offerings?status=eq.confirmed&mission_code=eq.${code}&select=year,month,amount,budget,mission_code&order=year.asc,month.asc`
  );
}

// ─── ARRAY HELPERS ────────────────────────────────────────────────────────────
function buildMonthArray(rows) {
  const arr = new Array(12).fill(null);
  rows.forEach(r => {
    const i = r.month - 1;
    if (r.amount != null) arr[i] = (arr[i] || 0) + r.amount;
  });
  return arr;
}

function buildBudgetArray(rows) {
  const arr = new Array(12).fill(null);
  rows.forEach(r => { arr[r.month - 1] = r.budget; });
  return arr;
}

function groupByMission(rows) {
  const result = {};
  rows.forEach(r => {
    const code = r.churches?.districts?.missions?.code ?? r.mission_code;
    if (!code) return;
    if (!result[code]) result[code] = {};
    if (!result[code][r.year]) result[code][r.year] = [];
    result[code][r.year].push(r);
  });
  return result;
}

function buildSpucTotal(grouped, year, field = 'amount') {
  const total = new Array(12).fill(null);
  Object.values(grouped).forEach(missionYears => {
    const rows = missionYears[year] || [];
    rows.forEach(r => {
      const i = r.month - 1;
      if (r[field] != null) total[i] = (total[i] || 0) + r[field];
    });
  });
  return total;
}

function splitYears(rows) {
  const y2025 = new Array(12).fill(null);
  const y2026 = new Array(12).fill(null);
  const budget = new Array(12).fill(null);
  rows.forEach(r => {
    const i = r.month - 1;
    if (r.year === 2025 && r.amount != null) y2025[i] = (y2025[i] || 0) + r.amount;
    if (r.year === 2026 && r.amount != null) y2026[i] = (y2026[i] || 0) + r.amount;
    if (r.budget != null) budget[i] = (budget[i] || 0) + r.budget;
  });
  return { y2025, y2026, budget };
}

function onLayoutReady(cb) {
  if (document.readyState === 'complete') {
    requestAnimationFrame(() => requestAnimationFrame(cb));
  } else {
    window.addEventListener('load', () => requestAnimationFrame(() => requestAnimationFrame(cb)));
  }
}

// ─── BALANCE SHEET ────────────────────────────────────────────────────────────
async function fetchBalanceSheet(year, month) {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/balance_sheet?year=eq.${year}&month=eq.${month}&limit=1`
  );
}

async function fetchBalanceSheetNoteCash(year, month) {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/balance_sheet_note_cash?year=eq.${year}&month=eq.${month}&order=sort_order.asc`
  );
}

async function fetchBalanceSheetNoteAr(year, month) {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/balance_sheet_note_ar?year=eq.${year}&month=eq.${month}&order=sort_order.asc`
  );
}

async function fetchBalanceSheetNoteArEntities(year, month) {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/balance_sheet_note_ar_sda?year=eq.${year}&month=eq.${month}&order=sort_order.asc`
  );
}

async function fetchBalanceSheetNoteAp(year, month) {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/balance_sheet_note_ap?year=eq.${year}&month=eq.${month}&order=sort_order.asc`
  );
}

async function fetchBalanceSheetNoteApEntities(year, month) {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/balance_sheet_note_ap_sda?year=eq.${year}&month=eq.${month}&order=sort_order.asc`
  );
}

// ─── INCOME STATEMENT ─────────────────────────────────────────────────────────
async function fetchIncomeStatementLines(reportYear, reportMonth) {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/income_statement_lines?report_year=eq.${reportYear}&report_month=eq.${reportMonth}&order=sort_order.asc`
  );
}

async function fetchIncomeStatementBudgets(reportYear, reportMonth) {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/income_statement_budgets?select=budget_year,budget_amount,income_statement_lines!inner(line_key,report_year,report_month)&income_statement_lines.report_year=eq.${reportYear}&income_statement_lines.report_month=eq.${reportMonth}`
  );
}

// ─── FINANCIAL INDICATOR ──────────────────────────────────────────────────────
async function fetchFinancialIndicator(reportYear, reportMonth) {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/financial_indicator?report_year=eq.${reportYear}&report_month=eq.${reportMonth}&limit=1`
  );
}

// ─── TITHE ACCOUNTABILITY ─────────────────────────────────────────────────────
async function fetchTitheAccountability(year, month) {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/tithe_accountability?year=eq.${year}&month=eq.${month}&order=sort_order.asc`
  );
}

// ─── YEARLY COMPARATIVE (Comparative page) ────────────────────────────────────
async function fetchYearlyComparative() {
  return supabaseRequest(`${UNION_URL}/rest/v1/yearly_comparative?order=year.asc`);
}
async function fetchNetIncomeVsOpex() {
  return supabaseRequest(`${UNION_URL}/rest/v1/net_income_vs_opex?order=sort_order.asc`);
}

// ─── MONTHLY REPORT ───────────────────────────────────────────────────────────
async function fetchMonthlyReport(year, month) {
  return supabaseRequest(
    `${UNION_URL}/rest/v1/monthly_report?year=eq.${year}&month=eq.${month}&order=sort_order.asc`
  );
}

// ─── UNION USERS (auth + profile) — uses USERS DB ────────────────────────────
const _usersInflight = new Map();

async function usersRequest(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = { ...USERS_HEADERS, 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (method === 'GET') {
    if (_usersInflight.has(url)) return _usersInflight.get(url);
    const p = fetch(url, { ...options, headers }).then(r => r.json()).finally(() => _usersInflight.delete(url));
    _usersInflight.set(url, p);
    return p;
  }
  return fetch(url, { ...options, headers }).then(r => r.json());
}

async function loginUser(username, password) {
  const data = await usersRequest(
    `${USERS_URL}/rest/v1/union_users?username=eq.${encodeURIComponent(username)}&password_hash=eq.${encodeURIComponent(password)}&is_active=eq.true&select=id,username,full_name,email,phone,two_fa_enabled,totp_secret&limit=1`
  );
  return Array.isArray(data) && data.length ? data[0] : null;
}

async function fetchCurrentUser(id) {
  const data = await usersRequest(
    `${USERS_URL}/rest/v1/union_users?id=eq.${id}&select=id,username,full_name,email,phone,two_fa_enabled,totp_secret&limit=1`
  );
  return Array.isArray(data) && data.length ? data[0] : null;
}


// ─── CROSS-TAB LOGOUT ────────────────────────────────────────────────────────
window.addEventListener('storage', e => {
  if (e.key !== 'spuc_logout') return;
  sessionStorage.clear();
  const path = location.pathname;
  const isIndex = path.endsWith('index.html') || path.endsWith('/');
  if (isIndex) return;
  const depth = (path.match(/\/Pages\/[^/]+\//) ? '../../' : '../');
  location.href = depth + 'index.html';
});

