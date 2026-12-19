'use strict';

/* ============================ constants ============================ */
const CATS = {
  food:    { label: 'Food and Dining', emoji: '🍽️', color: '#FF8A25', soft: '#FFF1E3' },
  groceries:{ label: 'Groceries', emoji: '🛒', color: '#2FA36B', soft: '#E7F6EE' },
  shopping:{ label: 'Shopping', emoji: '🛍️', color: '#2F80ED', soft: '#E7F0FE' },
  bills:   { label: 'Bills and Utilities', emoji: '🧾', color: '#B0304A', soft: '#FBE9ED' },
  travel:  { label: 'Travelling', emoji: '✈️', color: '#0FA3A3', soft: '#E3F6F6' },
  entertainment:{ label: 'Entertainment', emoji: '🎬', color: '#7B3FA0', soft: '#F1E8F9' },
  fuel:    { label: 'Fuel', emoji: '⛽', color: '#B7791F', soft: '#FBF1DE' },
  health:  { label: 'Health', emoji: '💊', color: '#D64550', soft: '#FDE9EA' },
  rent:    { label: 'Rent', emoji: '🏠', color: '#8C6A4A', soft: '#F2ECE4' },
  education:{ label: 'Education', emoji: '📚', color: '#4C6EF5', soft: '#E9EDFD' },
  other:   { label: 'Other', emoji: '✨', color: '#8E8E97', soft: '#F0F0F3' },
};

const ICATS = {
  salary:   { label: 'Salary', emoji: '💼', color: '#2FA36B', soft: '#E7F6EE' },
  freelance:{ label: 'Freelance', emoji: '💻', color: '#0FA3A3', soft: '#E3F6F6' },
  interest: { label: 'Interest', emoji: '🏦', color: '#2F80ED', soft: '#E7F0FE' },
  gift:     { label: 'Gift', emoji: '🎁', color: '#7B3FA0', soft: '#F1E8F9' },
};

const MODES = {
  gpay:  { label: 'Google Pay', badge: 'GP', account: 'gpay', color: '#2F80ED', soft: '#E7F0FE' },
  hdfc:  { label: 'HDFC Bank', badge: 'HD', account: 'hdfc', color: '#B0304A', soft: '#FBE9ED' },
  icici: { label: 'ICICI Bank', badge: 'IC', account: 'icici', color: '#F97316', soft: '#FFF1E3' },
  card:  { label: 'HDFC Credit Card', badge: 'CC', account: 'hdfccard', color: '#7B3FA0', soft: '#F1E8F9' },
  cash:  { label: 'Cash', badge: '₹', account: 'cashacct', color: '#2FA36B', soft: '#E7F6EE' },
};

/* These snapshots are never mutated, so "Reset to defaults" is always possible. */
const cloneMap = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, { ...v }]));
const DEFAULT_CATS = { expense: cloneMap(CATS), income: cloneMap(ICATS) };
const DEFAULT_MODES = cloneMap(MODES);

const CAT_PALETTE = [
  { color: '#FF8A25', soft: '#FFF1E3' },
  { color: '#2FA36B', soft: '#E7F6EE' },
  { color: '#2F80ED', soft: '#E7F0FE' },
  { color: '#B0304A', soft: '#FBE9ED' },
  { color: '#0FA3A3', soft: '#E3F6F6' },
  { color: '#7B3FA0', soft: '#F1E8F9' },
  { color: '#B7791F', soft: '#FBF1DE' },
  { color: '#4C6EF5', soft: '#E9EDFD' },
  { color: '#8E8E97', soft: '#F0F0F3' },
];

/* Note hints and quick tags follow the category picked on the Add screen. */
const CAT_HINTS = {
  expense: {
    food:          { note: 'e.g. Zomato, Swiggy or dinner', tags: ['zomato', 'swiggy', 'restaurant', 'cafe'] },
    groceries:     { note: 'e.g. DMart, Big Basket, vegetables', tags: ['dmart', 'bigbasket', 'vegetables'] },
    shopping:      { note: 'e.g. Amazon, Myntra order', tags: ['amazon', 'myntra', 'flipkart'] },
    bills:         { note: 'e.g. Electricity, Broadband', tags: ['electricity', 'broadband', 'recharge', 'dth'] },
    travel:        { note: 'e.g. Auto, bus, flight or hotel', tags: ['cab', 'train', 'flight', 'hotel'] },
    entertainment: { note: 'e.g. Netflix, movie tickets', tags: ['netflix', 'prime', 'movie', 'spotify'] },
    fuel:          { note: 'e.g. Petrol or diesel', tags: ['petrol', 'diesel', 'ev'] },
    health:        { note: 'e.g. Doctor, medicines', tags: ['doctor', 'medicines', 'lab'] },
    rent:          { note: 'e.g. Monthly rent', tags: ['monthly', 'maintenance'] },
    education:     { note: 'e.g. Course, books, fees', tags: ['course', 'books', 'fees'] },
    other:         { note: 'e.g. Gift, donation, misc', tags: ['gift', 'donation', 'misc'] },
  },
  income: {
    salary:    { note: 'e.g. Monthly salary', tags: ['monthly', 'bonus', 'incentive'] },
    freelance: { note: 'e.g. Project payment', tags: ['project', 'client', 'invoice'] },
    interest:  { note: 'e.g. FD or savings interest', tags: ['fd', 'savings', 'dividend'] },
    gift:      { note: 'e.g. Birthday or festival gift', tags: ['birthday', 'festival', 'family'] },
  },
};

function categoryHints(type, key) {
  if (type === 'transfer') return { note: 'e.g. Moving to savings', tags: [] };
  const kind = type === 'income' ? 'income' : 'expense';
  if (CAT_HINTS[kind][key]) return CAT_HINTS[kind][key];
  return kind === 'income'
    ? { note: 'e.g. What was this income for?', tags: ['extra', 'sidework', 'bonus'] }
    : { note: 'e.g. What was this for?', tags: ['essential', 'personal', 'work'] };
}

function pruneAddTags(prevType, prevCat, nextType, nextCat) {
  const prev = categoryHints(prevType, prevCat).tags;
  const next = categoryHints(nextType, nextCat).tags;
  ui.tags = ui.tags.filter((t) => !prev.includes(t) || next.includes(t));
}

const LS_KEY = 'paisa.v1';

/* ============================ utils ============================ */
const pad = (n) => String(n).padStart(2, '0');
const dstr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const monthKeyOfDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const uid = () => Math.random().toString(36).slice(2, 9);

const shiftMonth = (key, delta) => {
  const [y, m] = key.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return monthKeyOfDate(d);
};
const monthLabel = (key) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
};
const monthShortLabel = (key) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
};
const daysInMonth = (key) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m, 0).getDate();
};
const todayKey = () => dstr(new Date());

/* Tags are lowercase, short, and safe to show with a # prefix. */
function normalizeTag(raw) {
  return String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/^#+/, '')
    .replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{N}_-]/gu, '')
    .replace(/-{2,}/g, '-')
    .replace(/^[-_]+|[-_]+$/g, '')
    .slice(0, 16);
}

function usedTags(limit) {
  const counts = new Map();
  for (const t of state.transactions) {
    for (const tag of t.tags || []) {
      if (!tag || tag === 'bill') continue;
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit || 8)
    .map(([tag]) => tag);
}

const money = (n) => '₹' + Math.abs(Math.round(n || 0)).toLocaleString('en-IN');
const money2 = (n) => {
  const v = Math.abs(n || 0);
  const hasPaise = Math.abs(v - Math.round(v)) > 0.004;
  return '₹' + v.toLocaleString('en-IN', {
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2,
  });
};
const shortMoney = (n) => {
  const v = Math.abs(n || 0);
  const trim = (x) => String(+x.toFixed(1));
  if (v >= 10000000) return trim(v / 10000000) + 'Cr';
  if (v >= 100000) return trim(v / 100000) + 'L';
  if (v >= 1000) return trim(v / 1000) + 'K';
  return String(Math.round(v));
};
const dateLabel = (ds) => {
  if (!ds) return '';
  const d = new Date(ds + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};
const timeLabel = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${pad(hh)}:${pad(m)} ${ap}`;
};
const greeting = () => {
  const h = new Date().getHours();
  if (h < 5) return 'Up late,';
  if (h < 12) return 'Good morning,';
  if (h < 17) return 'Good afternoon,';
  return 'Good evening,';
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ============================ seed ============================ */
function buildSeed() {
  const tx = [];
  let seq = 0;
  const now = new Date();
  const Y = now.getFullYear();
  const M = now.getMonth();
  const prevM = M === 0 ? 11 : M - 1;
  const prevY = M === 0 ? Y - 1 : Y;

  const add = (type, amount, category, mode, note, y, m, day, time, tags) => {
    tx.push({
      id: 's' + seq++,
      type, amount, category, mode,
      note, date: `${y}-${pad(m + 1)}-${pad(day)}`,
      time: time || '10:00',
      tags: tags || [],
    });
  };

  /* previous month */
  add('income', 85000, 'salary', 'hdfc', 'Monthly salary', prevY, prevM, 1, '09:00');
  add('expense', 18000, 'rent', 'hdfc', 'Monthly rent', prevY, prevM, 2, '10:00');
  add('expense', 2340, 'groceries', 'gpay', 'Big Basket', prevY, prevM, 4, '19:10');
  add('expense', 640, 'food', 'gpay', 'Zomato dinner', prevY, prevM, 5, '21:30', ['zomato']);
  add('expense', 2200, 'fuel', 'cash', 'Petrol', prevY, prevM, 8, '08:40');
  add('expense', 3450, 'shopping', 'card', 'Myntra order', prevY, prevM, 10, '13:20');
  add('expense', 1980, 'bills', 'icici', 'Electricity bill', prevY, prevM, 12, '11:00');
  add('expense', 649, 'entertainment', 'card', 'Netflix', prevY, prevM, 14, '07:30');
  add('expense', 900, 'entertainment', 'gpay', 'Movie tickets', prevY, prevM, 16, '20:00');
  add('expense', 1875, 'groceries', 'gpay', 'DMart', prevY, prevM, 18, '17:45');
  add('income', 12000, 'freelance', 'gpay', 'Freelance project', prevY, prevM, 20, '18:00');
  add('expense', 700, 'health', 'cash', 'Doctor visit', prevY, prevM, 21, '10:30');
  add('expense', 1499, 'bills', 'icici', 'Broadband', prevY, prevM, 22, '12:00');
  add('expense', 1450, 'food', 'card', 'Dinner with friends', prevY, prevM, 25, '21:10');
  add('expense', 3200, 'travel', 'card', 'Weekend trip', prevY, prevM, 27, '06:00');
  add('expense', 380, 'food', 'gpay', 'Swiggy lunch', prevY, prevM, 29, '13:00', ['swiggy']);

  /* current month — only days up to today */
  const maxDay = Math.min(now.getDate(), 7);
  const cur = [
    [1, 'income', 85000, 'salary', 'hdfc', 'Monthly salary', '09:00'],
    [2, 'expense', 775, 'groceries', 'gpay', 'Groceries', '18:30'],
    [3, 'expense', 85.98, 'food', 'gpay', 'Zomato dinner', '21:15'],
    [4, 'expense', 2400, 'fuel', 'cash', 'Petrol', '08:20'],
    [5, 'expense', 600, 'groceries', 'gpay', 'Lunch and groceries', '13:00'],
    [5, 'expense', 186.02, 'travel', 'gpay', 'Auto ride', '19:40'],
    [6, 'expense', 2900, 'shopping', 'card', 'Amazon order', '16:10'],
    [6, 'expense', 1499, 'bills', 'icici', 'Broadband', '11:00'],
    [6, 'expense', 650, 'entertainment', 'gpay', 'Movie tickets', '20:30'],
    [7, 'expense', 649, 'entertainment', 'card', 'Netflix', '07:30'],
  ];
  for (const [day, type, amount, category, mode, note, time] of cur) {
    if (day > maxDay) continue;
    add(type, amount, category, mode, note, Y, M, day, time, note.includes('Zomato') ? ['zomato'] : []);
  }
  return tx;
}

function defaultAccounts() {
  return {
    hdfc: { id: 'hdfc', name: 'HDFC Bank', kind: 'bank', base: 154591 },
    icici: { id: 'icici', name: 'ICICI Savings', kind: 'bank', base: 38000 },
    hdfccard: { id: 'hdfccard', name: 'HDFC Credit Card', kind: 'card', limit: 150000 },
    gpay: { id: 'gpay', name: 'Google Pay', kind: 'wallet', base: 8064 },
    cashacct: { id: 'cashacct', name: 'Cash', kind: 'cash', base: 3200 },
  };
}

/* A brand-new account starts from zero, with no history. */
function freshAccounts() {
  const list = defaultAccounts();
  for (const a of Object.values(list)) {
    if (a.kind === 'card') a.limit = 150000;
    else a.base = 0;
  }
  return list;
}

function defaultBills(prevKey) {
  const paid = {};
  const mk = (id, name, amount, day, category, emoji, mode) => ({ id, name, amount, day, category, emoji, mode, paid: { ...paid }, paidAmt: {} });
  const list = [
    mk('b1', 'Monthly rent', 18000, 10, 'rent', '🏠', 'hdfc'),
    mk('b2', 'Broadband', 1499, 13, 'bills', '📡', 'icici'),
    mk('b3', 'Netflix', 649, 16, 'entertainment', '🎬', 'card'),
    mk('b4', 'Electricity', 2200, 19, 'bills', '💡', 'icici'),
    mk('b5', 'Credit card bill', 8500, 22, 'bills', '💳', 'hdfc'),
    mk('b6', 'Mobile recharge', 719, 26, 'bills', '📱', 'gpay'),
  ];
  for (const b of list) b.paid[prevKey] = true;
  return list;
}

/* Keep the first-run balances in line with the sample figures: derive the
   opening balance so the seeded transactions land on the intended totals. */
function alignSeedBalances() {
  const targets = { hdfc: 154591, icici: 38000, gpay: 8064, cashacct: 3200 };
  for (const id of Object.keys(targets)) {
    const acct = state.accounts[id];
    if (!acct) continue;
    const delta = accountBalance(id) - (acct.base || 0);
    acct.base = Math.max(0, targets[id] - delta);
  }
}

/* ============================ modes + editable catalogs ============================ */
function allModes() {
  return MODES;
}
function modeDef(id) {
  return MODES[id] || null;
}
function accountInitials(name) {
  return (name || 'AC')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}
function makeAccountMode(acct) {
  return { label: acct.name, badge: accountInitials(acct.name), account: acct.id, color: '#6f6f78', soft: '#F1F1F4', custom: true };
}

const isSafeKey = (k) => typeof k === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(k) && k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
const HEX6 = /^#[0-9a-fA-F]{6}$/;
const asNum = (v, fallback) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};
const asText = (v, max) => String(v == null ? '' : v).slice(0, max);
const cleanEmoji = (v, fallback) => Array.from(asText(v, 16)).slice(0, 2).join('') || fallback;

function defaultCats() {
  return { expense: cloneMap(DEFAULT_CATS.expense), income: cloneMap(DEFAULT_CATS.income) };
}
function defaultModesMap() {
  return cloneMap(DEFAULT_MODES);
}

function normalizeCats(raw) {
  const out = defaultCats();
  if (!raw || typeof raw !== 'object') return out;

  for (const type of ['expense', 'income']) {
    const src = raw[type];
    if (!src || typeof src !== 'object') continue;
    const clean = {};
    for (const [k, v] of Object.entries(src)) {
      if (!isSafeKey(k) || !v || typeof v !== 'object') continue;
      const fb = DEFAULT_CATS[type][k] || DEFAULT_CATS.expense.other;
      clean[k] = {
        label: asText(v.label, 40).trim() || k,
        emoji: cleanEmoji(v.emoji, fb.emoji),
        color: HEX6.test(v.color) ? v.color : fb.color,
        soft: HEX6.test(v.soft) ? v.soft : fb.soft,
      };
    }
    if (Object.keys(clean).length) out[type] = clean;
  }

  if (!out.expense.other) out.expense.other = { ...DEFAULT_CATS.expense.other };
  if (!out.income.salary) out.income.salary = { ...DEFAULT_CATS.income.salary };
  return out;
}

function modeFromRaw(v) {
  return {
    label: asText(v.label, 30).trim() || 'Payment mode',
    badge: Array.from(asText(v.badge, 8)).slice(0, 3).join('') || '₹',
    account: isSafeKey(v.account) ? v.account : '',
    color: HEX6.test(v.color) ? v.color : '#6F6F78',
    soft: HEX6.test(v.soft) ? v.soft : '#F1F1F4',
  };
}

function normalizeModes(raw, legacy) {
  let out = null;
  if (raw && typeof raw === 'object') {
    const tmp = {};
    for (const [k, v] of Object.entries(raw)) {
      if (!isSafeKey(k) || !v || typeof v !== 'object') continue;
      tmp[k] = modeFromRaw(v);
    }
    if (Object.keys(tmp).length) out = tmp;
  }
  if (out) return out;

  out = defaultModesMap();
  if (legacy && legacy.customModes && typeof legacy.customModes === 'object') {
    for (const [k, v] of Object.entries(legacy.customModes)) {
      if (!isSafeKey(k) || !v || typeof v !== 'object') continue;
      out[k] = modeFromRaw(v);
    }
  }
  if (legacy && Array.isArray(legacy.deletedModes)) {
    for (const k of legacy.deletedModes) {
      if (k !== 'cash' && isSafeKey(k)) delete out[k];
    }
  }
  return out;
}

function normalizeState(p) {
  const now = new Date();
  const cats = normalizeCats(p.cats);
  const modes = normalizeModes(p.modes, p);

  const accounts = {};
  if (p.accounts && typeof p.accounts === 'object') {
    for (const [k, a] of Object.entries(p.accounts)) {
      if (!isSafeKey(k) || !a || typeof a !== 'object') continue;
      const kind = ['bank', 'card', 'wallet', 'cash'].includes(a.kind) ? a.kind : 'bank';
      accounts[k] = {
        id: k,
        name: asText(a.name, 30).trim() || 'Account',
        kind,
        base: Math.max(0, asNum(a.base, 0)),
      };
      if (kind === 'card') accounts[k].limit = Math.max(0, asNum(a.limit, 0));
    }
  }
  if (!Object.keys(accounts).length) Object.assign(accounts, freshAccounts());

  const modeKeys = Object.keys(modes);
  const fallbackMode = modeKeys[0] || '';
  const transactions = [];
  const seen = new Set();
  if (Array.isArray(p.transactions)) {
    p.transactions.forEach((t) => {
      if (!t || typeof t !== 'object') return;
      const type = ['expense', 'income', 'transfer'].includes(t.type) ? t.type : 'expense';
      const amount = Math.round(asNum(t.amount, 0) * 100) / 100;
      if (!(amount > 0)) return;

      let id = isSafeKey(t.id) ? t.id : 't' + uid();
      while (seen.has(id)) id = 't' + uid();
      seen.add(id);

      const base = {
        id,
        type,
        amount,
        date: /^\d{4}-\d{2}-\d{2}$/.test(t.date) ? t.date : dstr(now),
        time: /^\d{2}:\d{2}$/.test(t.time) ? t.time : '12:00',
        note: asText(t.note, 80),
        tags: Array.isArray(t.tags)
          ? [...new Set(t.tags.map(normalizeTag).filter(Boolean))].slice(0, 10)
          : [],
      };

      if (type === 'transfer') {
        if (!isSafeKey(t.from) || !isSafeKey(t.to) || t.from === t.to) return;
        if (!accounts[t.from] || !accounts[t.to]) return;
        transactions.push({ ...base, from: t.from, to: t.to });
      } else {
        const cat = isSafeKey(t.category) && cats[type][t.category]
          ? t.category
          : (type === 'income' ? Object.keys(cats.income)[0] : 'other');
        const mode = isSafeKey(t.mode) && modes[t.mode] ? t.mode : fallbackMode;
        transactions.push({ ...base, category: cat, mode });
      }
    });
  }

  const bills = [];
  if (Array.isArray(p.bills)) {
    for (const b of p.bills) {
      if (!b || typeof b !== 'object') continue;
      const amount = Math.round(asNum(b.amount, 0));
      if (!(amount > 0)) continue;
      const category = isSafeKey(b.category) && cats.expense[b.category] ? b.category : 'other';
      const paid = {};
      if (b.paid && typeof b.paid === 'object') {
        for (const [mk, val] of Object.entries(b.paid)) {
          if (/^\d{4}-\d{2}$/.test(mk) && val === true) paid[mk] = true;
        }
      }
      const paidAmt = {};
      if (b.paidAmt && typeof b.paidAmt === 'object') {
        for (const [mk, val] of Object.entries(b.paidAmt)) {
          if (/^\d{4}-\d{2}$/.test(mk) && Number.isFinite(Number(val)) && Number(val) > 0) {
            paidAmt[mk] = Math.round(Number(val) * 100) / 100;
          }
        }
      }
      bills.push({
        id: isSafeKey(b.id) ? b.id : 'b' + uid(),
        name: asText(b.name, 30).trim() || 'Scheduled bill',
        amount,
        day: Math.min(31, Math.max(1, Math.round(asNum(b.day, 1)))),
        category,
        emoji: cleanEmoji(b.emoji, cats.expense[category].emoji),
        mode: isSafeKey(b.mode) && modes[b.mode] ? b.mode : fallbackMode,
        paid,
        paidAmt,
      });
    }
  }

  return {
    name: asText(p.name, 20).trim() || 'Friend',
    transactions,
    accounts,
    bills,
    budget: Math.max(0, Math.round(asNum(p.budget, 40000))),
    viewMonth: /^\d{4}-\d{2}$/.test(p.viewMonth) ? p.viewMonth : monthKeyOfDate(now),
    showBalance: p.showBalance !== false,
    lastReminder: /^\d{4}-\d{2}-\d{2}$/.test(p.lastReminder) ? p.lastReminder : null,
    onboarded: p.onboarded !== false,
    cats,
    modes,
  };
}

function replaceMap(target, source) {
  for (const key of Object.keys(target)) delete target[key];
  for (const [key, value] of Object.entries(source)) target[key] = { ...value };
}

function applyCatalogs() {
  replaceMap(CATS, state.cats.expense);
  replaceMap(ICATS, state.cats.income);
  replaceMap(MODES, state.modes);
}

/* Repairs the effective state after a load, import or reset. */
function finalizeState() {
  state.cats = normalizeCats(state.cats);
  state.modes = normalizeModes(state.modes, null);
  for (const key of Object.keys(state.modes)) {
    if (!state.accounts[state.modes[key].account]) delete state.modes[key];
  }
  if (!Object.keys(state.modes).length) {
    const acct = Object.values(state.accounts)[0];
    if (acct) state.modes['m' + acct.id] = makeAccountMode(acct);
  }
  applyCatalogs();

  const curCats = ui.type === 'income' ? ICATS : CATS;
  if (!curCats[ui.category]) ui.category = Object.keys(curCats)[0] || 'other';
  if (!MODES[ui.mode]) ui.mode = Object.keys(MODES)[0] || '';
  if (!state.accounts[ui.from]) ui.from = Object.keys(state.accounts)[0] || '';
  if (!state.accounts[ui.to]) {
    ui.to = Object.keys(state.accounts)[1] || Object.keys(state.accounts)[0] || '';
  }
}

function getCat(key, type) {
  const defs = type === 'income' ? ICATS : CATS;
  const fallback = type === 'income'
    ? (ICATS.salary || Object.values(ICATS)[0])
    : (CATS.other || Object.values(CATS)[0]);
  return defs[key] || fallback || { label: 'Other', emoji: '✨', color: '#8E8E97', soft: '#F0F0F3' };
}

function addModeForAccount(acct) {
  if (Object.values(state.modes).some((m) => m.account === acct.id)) return '';
  let key = 'm' + acct.id;
  if (state.modes[key]) key = 'm' + uid();
  state.modes[key] = makeAccountMode(acct);
  applyCatalogs();
  return key;
}

function syncModeForAccount(acct) {
  let changed = false;
  for (const [key, mode] of Object.entries(state.modes)) {
    if (mode.account !== acct.id) continue;
    state.modes[key] = { ...mode, label: acct.name, badge: accountInitials(acct.name) };
    changed = true;
  }
  if (changed) applyCatalogs();
}

function modeUsage(key) {
  return state.transactions.filter((t) => t.mode === key).length
    + state.bills.filter((b) => b.mode === key).length;
}

function accountUsage(id) {
  const tx = state.transactions.filter((t) => {
    if (t.type === 'transfer') return t.from === id || t.to === id;
    const m = modeDef(t.mode);
    return !!m && m.account === id;
  }).length;
  const bills = state.bills.filter((b) => {
    const m = modeDef(b.mode);
    return !!m && m.account === id;
  }).length;
  return tx + bills;
}

function categoryUsage(type, key) {
  let n = state.transactions.filter((t) => t.type === type && t.category === key).length;
  if (type === 'expense') n += state.bills.filter((b) => b.category === key).length;
  return n;
}

/* ============================ state ============================ */
let state = {
  name: 'Friend',
  transactions: [],
  accounts: {},
  bills: [],
  budget: 40000,
  viewMonth: null,
  showBalance: true,
  lastReminder: null,
  onboarded: false,
  cats: defaultCats(),
  modes: defaultModesMap(),
};

const ui = {
  type: 'expense',
  category: 'food',
  mode: 'cash',
  from: 'hdfc',
  to: 'gpay',
  tags: [],
  statsMode: 'expense',
  selectedCat: null,
  showAll: false,
  search: '',
  scope: 'all',
  homeMonth: null,
  billStatus: 'upcoming',
  billQuery: '',
  billMonth: null,
  compareSel: [],
  compareMonths: [],
  addMonth: null,
  creditView: 'available',
  tab: 'home',
};

function homeMonthKey() {
  const cur = monthKeyOfDate(new Date());
  return ui.homeMonth && /^\d{4}-\d{2}$/.test(ui.homeMonth) ? ui.homeMonth : cur;
}

/* Every month that has saved activity, plus this month and last month. */
function historyMonths(extraKey) {
  const cur = monthKeyOfDate(new Date());
  const set = new Set([cur, shiftMonth(cur, -1)]);
  if (extraKey && /^\d{4}-\d{2}$/.test(extraKey)) set.add(extraKey);
  for (const t of state.transactions) {
    if (t.date && /^\d{4}-\d{2}/.test(t.date)) set.add(t.date.slice(0, 7));
  }
  for (const b of state.bills) {
    for (const k of Object.keys(b.paid || {})) {
      if (/^\d{4}-\d{2}$/.test(k)) set.add(k);
    }
  }
  return [...set].sort().reverse();
}

function blankState(name) {
  const now = new Date();
  return {
    name: name || 'Friend',
    transactions: [],
    accounts: freshAccounts(),
    bills: [],
    budget: 40000,
    viewMonth: monthKeyOfDate(now),
    showBalance: true,
    lastReminder: null,
    onboarded: false,
    cats: defaultCats(),
    modes: defaultModesMap(),
  };
}

function sampleState(name) {
  const now = new Date();
  return {
    name: name || 'Vasudha',
    transactions: buildSeed(),
    accounts: defaultAccounts(),
    bills: defaultBills(shiftMonth(monthKeyOfDate(now), -1)),
    budget: 40000,
    viewMonth: monthKeyOfDate(now),
    showBalance: true,
    lastReminder: null,
    onboarded: true,
    cats: defaultCats(),
    modes: defaultModesMap(),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      state = normalizeState(JSON.parse(raw));
      finalizeState();
      return;
    }
  } catch (e) { /* unreadable data falls through to a clean start */ }
  state = blankState('');
  finalizeState();
}

function persistLocal() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* noop */ }
}

function saveState() {
  persistLocal();
  queueCloudSave();
}

/* Debounced push to the signed-in account so fast edits become one write. */
let cloudSaveTimer = null;
function queueCloudSave() {
  if (!cloudUser || cloudMode !== 'signed-in' || !window.PaisaCloud) return;
  clearTimeout(cloudSaveTimer);
  cloudSaveTimer = setTimeout(() => {
    window.PaisaCloud.save(state).catch(() => {
      if (!cloudWarned) {
        cloudWarned = true;
        toast('Saved on this device — trying your account again shortly', '📶');
        setTimeout(() => { cloudWarned = false; }, 20000);
      }
    });
  }, 900);
}

function applySetup(kind, name) {
  const clean = (name || '').trim().slice(0, 20);
  state = kind === 'sample' ? sampleState(clean) : blankState(clean || 'Friend');
  state.onboarded = true;
  finalizeState();
  if (kind === 'sample') {
    alignSeedBalances();
    finalizeState();
  }
  saveState();
  hideWelcome();
  ui.homeMonth = null;
  ui.billMonth = null;
  ui.compareMonths = [];
  ui.compareSel = [];
  renderAll();
  switchTab('home');
  toast(kind === 'sample' ? 'Sample data loaded' : 'Fresh account ready — add your first entry', kind === 'sample' ? '✨' : '🌱');
}

function showWelcome() {
  const el = document.getElementById('welcome');
  if (!el) return;
  el.hidden = false;
  document.body.style.overflow = 'hidden';
  const nameInput = document.getElementById('wName');
  if (nameInput) {
    const fallback = cloudUser && cloudUser.name ? cloudUser.name.trim().split(/\s+/)[0] : '';
    nameInput.value = state.name && state.name !== 'Friend' ? state.name : fallback;
  }
  const cancel = document.getElementById('wCancel');
  if (cancel) cancel.hidden = !state.onboarded;
  if (nameInput && window.matchMedia('(min-width: 900px)').matches) {
    setTimeout(() => nameInput.focus(), 120);
  }
  const note = document.getElementById('welcomeNote');
  if (note) note.textContent = cloudUser && cloudUser.email
    ? `Signed in as ${cloudUser.email}. You can sign out anytime in Settings.`
    : 'Your entries stay in this browser.';
}

function hideWelcome() {
  const el = document.getElementById('welcome');
  if (!el) return;
  el.hidden = true;
  document.body.style.overflow = '';
}

function resetApp() {
  try { localStorage.removeItem(LS_KEY); } catch (e) { /* ignore */ }
  location.reload();
}

/* ============================ aggregates ============================ */
function inScope(t, scope) {
  if (!scope || scope === 'all') return true;
  if (t.type === 'transfer') return t.from === scope || t.to === scope;
  const m = modeDef(t.mode);
  return !!m && m.account === scope;
}

function aggregate(key, mode, scope) {
  const defs = mode === 'income' ? ICATS : CATS;
  const map = {};
  let total = 0;
  for (const t of state.transactions) {
    if (t.type !== mode) continue;
    if (!t.date.startsWith(key)) continue;
    if (!inScope(t, scope)) continue;
    if (!defs[t.category]) continue;
    map[t.category] = (map[t.category] || 0) + t.amount;
    total += t.amount;
  }
  const rows = Object.entries(map)
    .map(([cat, val]) => {
      const d = defs[cat];
      return { cat, label: d.label, emoji: d.emoji, color: d.color, soft: d.soft, total: val };
    })
    .sort((a, b) => b.total - a.total);
  return { total, rows };
}

function dailySeries(key, mode, scope) {
  const dim = daysInMonth(key);
  const arr = new Array(dim).fill(0);
  for (const t of state.transactions) {
    if (t.type !== mode || !t.date.startsWith(key)) continue;
    if (!inScope(t, scope)) continue;
    const day = Number(t.date.slice(8, 10));
    if (day >= 1 && day <= dim) arr[day - 1] += t.amount;
  }
  return arr;
}

function accountBalance(id) {
  const acct = state.accounts[id];
  if (!acct) return 0;
  if (acct.kind === 'card') {
    let used = 0;
    for (const t of state.transactions) {
      const m = modeDef(t.mode);
      if (t.type === 'expense' && m && m.account === id) used += t.amount;
      if (t.type === 'income' && m && m.account === id) used -= t.amount;
    }
    return Math.max(0, (acct.limit || 0) - used);
  }
  let bal = acct.base || 0;
  for (const t of state.transactions) {
    const m = t.mode ? modeDef(t.mode) : null;
    const modeAcct = m ? m.account : null;
    if ((t.type === 'expense' || t.type === 'income') && modeAcct === id) {
      bal += t.type === 'income' ? t.amount : -t.amount;
    }
    if (t.type === 'transfer') {
      if (t.from === id) bal -= t.amount;
      if (t.to === id) bal += t.amount;
    }
  }
  return bal;
}

function availableBalance() {
  let sum = 0;
  for (const a of Object.values(state.accounts)) {
    if (a.kind === 'bank' || a.kind === 'wallet' || a.kind === 'cash') sum += accountBalance(a.id);
  }
  return sum;
}

function availableCredit() {
  let sum = 0;
  for (const a of Object.values(state.accounts)) {
    if (a.kind === 'card') sum += accountBalance(a.id);
  }
  return sum;
}

/* ============================ charts ============================ */
function renderDonut(rows, mode) {
  const svg = document.getElementById('donut');
  const total = rows.reduce((s, r) => s + r.total, 0);
  const R = 74;
  const C = 2 * Math.PI * R;
  let acc = 0;
  const segs = rows.map((r) => {
    const frac = total ? r.total / total : 0;
    const len = Math.max(0.001, frac * C - 4);
    const sel = ui.selectedCat === r.cat;
    const seg = `<circle class="dseg${sel ? ' sel' : ''}" data-cat="${r.cat}" cx="100" cy="100" r="${R}" fill="none" stroke="${r.color}" stroke-width="${sel ? 26 : 22}" stroke-dasharray="${len} ${C - len}" stroke-dashoffset="${-acc}" transform="rotate(-90 100 100)"/>`;
    acc += frac * C;
    return seg;
  }).join('');
  svg.innerHTML = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="#F0F0F3" stroke-width="22"/>${segs}`;
  svg.querySelectorAll('.dseg').forEach((el) => {
    el.addEventListener('click', () => {
      ui.selectedCat = el.dataset.cat;
      renderStats();
    });
  });
  const centerTotal = document.getElementById('donutTotal');
  centerTotal.textContent = money(total);
  document.getElementById('donutSub').textContent = mode === 'income' ? 'received' : 'spent';

  const list = document.getElementById('catList');
  list.innerHTML = rows.length
    ? rows.map((r) => {
      const pct = total ? Math.round((r.total / total) * 100) : 0;
      return `
      <button class="cat-row${ui.selectedCat === r.cat ? ' sel' : ''}" data-cat="${r.cat}">
        <span class="tile" style="background:${r.soft}">${esc(r.emoji)}</span>
        <span class="cat-row-name">${esc(r.label)}</span>
        <span class="cat-row-pct num">${pct}%</span>
        <span class="cat-row-amt num">${money2(r.total)}</span>
      </button>`;
    }).join('')
    : '<div class="empty-note">No transactions for this month yet.</div>';
  list.querySelectorAll('.cat-row').forEach((el) => {
    el.addEventListener('click', () => {
      ui.selectedCat = el.dataset.cat;
      renderStats();
    });
  });
}

function niceMax(v) {
  if (v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * pow;
}

function renderLineChart(el, values, opts) {
  const W = Math.max(260, el.clientWidth || 320);
  const H = 170;
  const padL = 34, padR = 8, padT = 10, padB = 22;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const n = values.length;
  let cumulative = 0;
  const cum = values.map((v) => (cumulative += v));
  const max = niceMax(Math.max(opts.projected || 0, cum[n - 1] || 0) || 1);
  const x = (i) => padL + (plotW * i) / Math.max(1, n - 1);
  const y = (v) => padT + plotH - (plotH * v) / max;
  const lastIdx = opts.lastDataIndex;
  let solid = '';
  let dots = '';
  for (let i = 0; i <= lastIdx; i++) {
    const px = x(i), py = y(cum[i]);
    solid += (i === 0 ? 'M' : 'L') + px.toFixed(1) + ' ' + py.toFixed(1);
    dots += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="2.6" fill="#fff" stroke="${opts.color}" stroke-width="1.8"/>`;
  }
  let dashed = '';
  let projDot = '';
  if (opts.projected !== null) {
    const endX = x(n - 1), endY = y(opts.projected);
    dashed = `<line x1="${x(lastIdx).toFixed(1)}" y1="${y(cum[lastIdx]).toFixed(1)}" x2="${endX.toFixed(1)}" y2="${endY.toFixed(1)}" stroke="${opts.color}" stroke-width="1.6" stroke-dasharray="4 4" opacity="0.55"/>`;
    projDot = `<circle cx="${endX.toFixed(1)}" cy="${endY.toFixed(1)}" r="3" fill="#fff" stroke="${opts.color}" stroke-width="1.6" stroke-dasharray="2 2"/>`;
  }

  const grid = [0, 1, 2, 3, 4].map((k) => {
    const val = (max * k) / 4;
    const gy = y(val);
    return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="#F1F1F4" stroke-width="1"/>
      <text x="${padL - 6}" y="${(gy + 3).toFixed(1)}" text-anchor="end" font-size="8" fill="#6B6B73" font-family="inherit">${shortMoney(val)}</text>`;
  }).join('');

  const tickDays = [1, 5, 10, 15, 20, 25, n];
  const uniq = tickDays.filter((d, i, arr) => d >= 1 && d <= n && arr.indexOf(d) === i);
  const ticks = uniq.map((d) => {
    const px = x(d - 1);
    return `<text x="${px.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="8" fill="#6B6B73" font-family="inherit">${pad(d)}/${opts.monthNo}</text>`;
  }).join('');

  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" preserveAspectRatio="none" style="height:${H}px">
    ${grid}${ticks}
    <path d="${solid}" fill="none" stroke="${opts.color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    ${dots}${dashed}${projDot}
  </svg>`;
}

function renderBarChart(el, values, opts) {
  const W = Math.max(260, el.clientWidth || 320);
  const H = 150;
  const padL = 30, padR = 8, padT = 8, padB = 22;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const n = values.length;
  const max = niceMax(Math.max.apply(null, values) || 1);
  const bw = Math.max(3, plotW / n - 2.4);
  const bars = values.map((v, i) => {
    const bh = (plotH * v) / max;
    const bx = padL + (plotW * i) / n + ((plotW / n) - bw) / 2;
    const by = padT + plotH - bh;
    return `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(0, bh).toFixed(1)}" rx="${Math.min(3, bw / 2).toFixed(1)}" fill="${v > 0 ? opts.color : '#F1F1F4'}"/>`;
  }).join('');

  const evalDays = opts.elapsed || n;
  const sum = values.reduce((s, v) => s + v, 0);
  const avg = sum / Math.max(1, evalDays);
  const avgY = padT + plotH - (plotH * avg) / max;

  const grid = [0, 1, 2].map((k) => {
    const val = (max * k) / 2;
    const gy = yVal(val);
    return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${W - padR}" y2="${gy.toFixed(1)}" stroke="#F1F1F4" stroke-width="1"/>
      <text x="${padL - 6}" y="${(gy + 3).toFixed(1)}" text-anchor="end" font-size="8" fill="#6B6B73" font-family="inherit">${shortMoney(val)}</text>`;
  }).join('');
  function yVal(v) { return padT + plotH - (plotH * v) / max; }

  const ticks = [1, 5, 10, 15, 20, 25, n].filter((d, i, arr) => d >= 1 && d <= n && arr.indexOf(d) === i).map((d) => {
    const px = padL + (plotW * (d - 1) + plotW / 2) / n;
    return `<text x="${px.toFixed(1)}" y="${H - 6}" text-anchor="middle" font-size="8" fill="#6B6B73" font-family="inherit">${pad(d)}/${opts.monthNo}</text>`;
  }).join('');

  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" preserveAspectRatio="none" style="height:${H}px">
    ${grid}${bars}
    <line x1="${padL}" y1="${avgY.toFixed(1)}" x2="${W - padR}" y2="${avgY.toFixed(1)}" stroke="#A2A2AB" stroke-width="1" stroke-dasharray="3 4"/>
    <text x="${W - padR}" y="${(avgY - 5).toFixed(1)}" text-anchor="end" font-size="8" font-weight="700" fill="#6F6F78" font-family="inherit">Avg ${money(Math.round(avg))}</text>
    ${ticks}
  </svg>`;
}

/* ============================ render: home ============================ */
function hasToday() {
  return state.transactions.some((t) => t.date === todayKey());
}

function modeBadge(modeKey) {
  const m = modeDef(modeKey);
  if (!m) return '';
  return `<span class="mode-badge" style="background:${m.soft};color:#2a2a31">${esc(m.badge)}</span>`;
}

function acctEmoji(kind) {
  return kind === 'bank' ? '🏦' : kind === 'card' ? '💳' : kind === 'wallet' ? '📱' : '💵';
}

function txRowHTML(t, opts = {}) {
  const isIncome = t.type === 'income';
  const isTransfer = t.type === 'transfer';
  const tags = Array.isArray(t.tags) ? t.tags.filter(Boolean) : [];
  let emoji, title, subHTML, amountHTML;

  if (isTransfer) {
    const from = state.accounts[t.from];
    const to = state.accounts[t.to];
    emoji = '🔁';
    title = t.note || 'Transfer';
    subHTML = `${esc(from ? from.name : '')} → ${esc(to ? to.name : '')}`;
    amountHTML = `<span class="tx-amt num">${money2(t.amount)}</span>`;
  } else {
    const def = getCat(t.category, t.type);
    const m = modeDef(t.mode);
    emoji = def.emoji;
    title = t.note || def.label;
    subHTML = `${modeBadge(t.mode)}${esc(m ? m.label : def.label)}`;
    amountHTML = `<span class="tx-amt num ${isIncome ? 'in' : ''}">${isIncome ? '+' : '-'}${money2(t.amount)}</span>`;
  }

  const tileBg = isTransfer ? '#F1F1F4' : getCat(t.category, t.type).soft;
  const tagHTML = !opts.hideTags && tags.length
    ? `<span class="tx-tags">${tags.slice(0, 3).map((tag) => `<span class="tx-tag" data-tag="${esc(tag)}" title="Show all #${esc(tag)} entries">#${esc(tag)}</span>`).join('')}${tags.length > 3 ? `<span class="tx-tag more" title="${esc(tags.slice(3).map((tag) => '#' + tag).join(', '))}">+${tags.length - 3}</span>` : ''}</span>`
    : '';

  return `
    <li class="tx">
      <button class="tx-open" data-tx="${esc(t.id)}">
        <span class="tile" style="background:${tileBg}">${esc(emoji)}</span>
        <span class="tx-mid">
          <span class="tx-note">${esc(title)}</span>
          <span class="tx-sub">${subHTML}</span>
          ${tagHTML}
        </span>
        <span class="tx-right">
          ${amountHTML}
          <span class="tx-date">${dateLabel(t.date)}</span>
        </span>
      </button>
    </li>`;
}

function renderTxList() {
  const list = document.getElementById('txList');
  const key = homeMonthKey();
  const q = ui.search.trim().toLowerCase();
  let rows = state.transactions.filter((t) => t.date.startsWith(key) && inScope(t, ui.scope));

  if (q) {
    rows = rows.filter((t) => {
      const def = getCat(t.category, t.type);
      const m = modeDef(t.mode);
      const hay = `${(t.note || '')} ${def.label} ${m ? m.label : ''} ${t.type} ${(t.tags || []).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }

  rows.sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const totalRows = rows.length;
  if (!ui.showAll && !q) rows = rows.slice(0, 7);

  const seeAll = document.getElementById('seeAll');
  if (seeAll) {
    seeAll.hidden = Boolean(q) || totalRows <= 7;
    seeAll.textContent = ui.showAll ? 'Show less' : 'See all';
  }

  list.innerHTML = rows.length
    ? rows.map(txRowHTML).join('')
    : `<li class="tx-empty">${q ? `No matching transactions in ${monthLabel(key)}.` : `No entries in ${monthLabel(key)}.`}</li>`;
}

function openTagSheet(tag) {
  const rows = state.transactions.filter((t) => (t.tags || []).includes(tag));
  const spent = rows.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const received = rows.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const sorted = rows.slice().sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const html = `<div class="tag-summary">
      <div class="tag-sum-top">
        <span class="tag on">#${esc(tag)}</span>
        <span class="tag-sum-count">${rows.length} ${rows.length === 1 ? 'entry' : 'entries'} · all months</span>
      </div>
      <p class="tag-sum-amounts"><strong>${money(spent)}</strong> spent${received ? ` · <strong>${money(received)}</strong> received` : ''}</p>
    </div>
    <div class="sec-head"><h2>Transactions</h2></div>
    <ul class="tx-list">${sorted.length ? sorted.map((t) => txRowHTML(t, { hideTags: true })).join('') : '<li class="tx-empty">No entries with this tag.</li>'}</ul>`;
  openSheet(`Tag #${tag}`, html);
  sheetBody.querySelectorAll('[data-tx]').forEach((el) => {
    el.addEventListener('click', () => openEditTx(el.dataset.tx));
  });
}

function renderMiniBills(key) {
  const cur = monthKeyOfDate(new Date());
  const isCurrent = key === cur;
  const isPast = key < cur;
  const title = document.getElementById('billsMiniTitle');
  if (title) {
    title.textContent = isCurrent
      ? 'Upcoming bills'
      : isPast ? `Bills paid · ${monthShortLabel(key)}` : `Upcoming bills · ${monthShortLabel(key)}`;
  }
  const wrap = document.getElementById('billsMini');
  const list = (isPast ? state.bills.filter((b) => b.paid[key]) : state.bills.filter((b) => !b.paid[key]))
    .sort((a, b) => a.day - b.day);
  const upcoming = list.slice(0, 3);
  if (!upcoming.length) {
    if (isPast) {
      wrap.innerHTML = `<div class="empty-note">No bill payments recorded for ${monthShortLabel(key)}.</div>`;
      return;
    }
    wrap.innerHTML = state.bills.length
      ? `<div class="empty-note">${isCurrent ? 'All bills are paid for this month 🎉' : `No bills due in ${monthShortLabel(key)} 🎉`}</div>`
      : '<div class="empty-note">No bills scheduled yet — add rent, recharge or a subscription.</div>';
    return;
  }
  wrap.innerHTML = upcoming.map((b) => `
    <div class="mini-bill">
      <span class="tile" style="background:${getCat(b.category, 'expense').soft}">${esc(b.emoji)}</span>
      <div class="tx-mid">
        <p class="tx-note">${esc(b.name)}</p>
        <p class="tx-sub">${dateLabel(billDueDate(key, b.day))} · ${isPast ? 'Paid' : 'Monthly'}</p>
      </div>
      <div class="tx-right">
        <p class="tx-amt num">${money(isPast ? billAmountFor(b, key) : b.amount)}</p>
        <p class="tx-date">${b.mode === undefined ? '' : modeDef(b.mode) ? esc(modeDef(b.mode).label) : ''}</p>
      </div>
    </div>`).join('');
}

function renderScopeRow() {
  const row = document.getElementById('scopeRow');
  const accts = Object.values(state.accounts);
  row.innerHTML = `<button class="scope-chip${ui.scope === 'all' ? ' on' : ''}" data-scope="all">All accounts</button>` +
    accts.map((a) => `<button class="scope-chip${ui.scope === a.id ? ' on' : ''}" data-scope="${esc(a.id)}">${esc(a.name)}</button>`).join('');
  const syncFade = () => {
    row.classList.toggle('is-scrollable', row.scrollWidth > row.clientWidth + 2);
    row.classList.toggle('at-end', row.scrollLeft + row.clientWidth >= row.scrollWidth - 2);
  };
  syncFade();
  row.onpointerdown = syncFade;
  row.onscroll = syncFade;
  row.querySelectorAll('[data-scope]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.scope = btn.dataset.scope;
      renderHome();
    });
  });
}

function renderHome() {
  document.getElementById('hiSub').textContent = greeting();
  document.getElementById('hiName').textContent = state.name;
  document.getElementById('avatar').textContent = (state.name || 'P').trim().charAt(0).toUpperCase();
  document.getElementById('bellDot').classList.toggle('on', !hasToday());
  renderScopeRow();

  const key = homeMonthKey();
  const isCurrent = key === monthKeyOfDate(new Date());
  document.getElementById('homeMonthLabel').textContent = monthLabel(key);
  const scopedAcct = ui.scope !== 'all' ? state.accounts[ui.scope] : null;
  document.getElementById('cfPill').textContent = scopedAcct ? scopedAcct.name : (isCurrent ? 'This month' : monthShortLabel(key));
  const spent = aggregate(key, 'expense', ui.scope).total;
  const income = aggregate(key, 'income', ui.scope).total;
  document.getElementById('cfSpent').textContent = money(spent);
  document.getElementById('cfIncome').textContent = money(income);
  const net = income - spent;
  document.getElementById('cfNet').textContent = (net < 0 ? '-' : '+') + money(net);
  document.getElementById('txHeading').textContent = isCurrent ? 'Recent transactions' : `Transactions · ${monthShortLabel(key)}`;

  renderTxList();
  renderMiniBills(key);
}

/* ============================ render: stats ============================ */
function renderStats() {
  const key = state.viewMonth;
  document.getElementById('monthLabel').textContent = monthLabel(key);

  document.querySelectorAll('#statsSeg .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.mode === ui.statsMode);
  });

  const agg = aggregate(key, ui.statsMode);
  document.getElementById('catTotal').textContent = `${money2(agg.total)} ${ui.statsMode === 'income' ? 'received' : 'spent'}`;
  if (!agg.rows.some((r) => r.cat === ui.selectedCat)) ui.selectedCat = agg.rows[0] ? agg.rows[0].cat : null;
  renderDonut(agg.rows, ui.statsMode);

  const now = new Date();
  const isCurrent = key === monthKeyOfDate(now);
  const dim = daysInMonth(key);
  const lastData = isCurrent ? Math.min(now.getDate(), dim) : dim;
  const values = dailySeries(key, ui.statsMode);
  const sum = values.reduce((s, v) => s + v, 0);
  const avg = sum / Math.max(1, lastData);
  const projected = isCurrent && lastData < dim ? sum + avg * (dim - lastData) : null;

  document.getElementById('trendNote').textContent = isCurrent
    ? `Day ${lastData} of ${dim}`
    : `${dim} days`;

  renderLineChart(document.getElementById('lineChart'), values, {
    lastDataIndex: lastData - 1,
    projected,
    color: ui.statsMode === 'income' ? '#16A34A' : '#F97316',
    monthNo: Number(key.slice(5, 7)),
  });
  renderBarChart(document.getElementById('barChart'), values, {
    color: ui.statsMode === 'income' ? '#16A34A' : '#F97316',
    monthNo: Number(key.slice(5, 7)),
    elapsed: lastData,
  });

  renderComparePanel();
}

/* ============================ history + compare ============================ */
function openMonthHistory(target) {
  const cur = monthKeyOfDate(new Date());
  const active = target === 'home' ? homeMonthKey() : target === 'bills' ? billMonthKey() : state.viewMonth;
  const months = historyMonths(active);
  const rows = months.map((k) => {
    const spent = aggregate(k, 'expense').total;
    const income = aggregate(k, 'income').total;
    const isCur = k === cur;
    return `<button class="manage-row month-row${k === active ? ' sel' : ''}" data-month="${esc(k)}">
      <span class="tile" style="background:var(--track)">${isCur ? '📍' : '📅'}</span>
      <span class="manage-body">
        <span class="manage-name">${esc(monthLabel(k))}${isCur ? ' · This month' : ''}</span>
        <span class="manage-sub">${money(spent)} spent · ${money(income)} income</span>
      </span>
      <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>
    </button>`;
  }).join('');
  openSheet(target === 'stats' ? 'Month history' : 'Choose a month', `<div class="manage-list">${rows}</div>
    <p class="sheet-note">All entries are saved with their date, so previous months stay available here.</p>`);
  sheetBody.querySelectorAll('[data-month]').forEach((el) => {
    el.addEventListener('click', () => {
      const k = el.dataset.month;
      if (target === 'home') {
        ui.homeMonth = k === cur ? null : k;
        ui.showAll = false;
        closeSheet();
        renderHome();
      } else if (target === 'bills') {
        ui.billMonth = k === cur ? null : k;
        closeSheet();
        renderBills();
      } else {
        state.viewMonth = k;
        ui.selectedCat = null;
        saveState();
        closeSheet();
        renderStats();
      }
    });
  });
}

function defaultCompareSelection(months) {
  const withSpend = months.filter((k) => aggregate(k, 'expense').total > 0);
  if (withSpend.length >= 2) return withSpend.slice(0, 2);
  return months.slice(0, 2);
}

function openComparePicker() {
  const months = historyMonths(state.viewMonth);
  if (months.length < 2) {
    toast('Add entries in another month to compare', '⚠️');
    return;
  }
  const valid = (ui.compareSel || []).filter((k) => months.includes(k));
  ui.compareSel = valid.length >= 2 ? valid : defaultCompareSelection(months);
  const cur = monthKeyOfDate(new Date());
  const rows = months.map((k) => {
    const on = ui.compareSel.includes(k);
    const spent = aggregate(k, 'expense').total;
    const count = state.transactions.filter((t) => t.type === 'expense' && t.date.startsWith(k)).length;
    return `<button type="button" class="cmp-opt${on ? ' on' : ''}" data-cmpmonth="${esc(k)}" aria-pressed="${on}">
      <span class="cmp-check">${on ? '✓' : ''}</span>
      <span class="cmp-body">
        <span class="cmp-month">${esc(monthLabel(k))}${k === cur ? ' <span class="cmp-tag">This month</span>' : ''}</span>
        <span class="cmp-sub">${count ? `${money(spent)} spent · ${count} ${count === 1 ? 'expense' : 'expenses'}` : 'No expenses yet'}</span>
      </span>
    </button>`;
  }).join('');
  const n = ui.compareSel.length;
  const html = `<p class="sheet-note cmp-intro">Pick two or more months. We compare spending month over month and show where it increased.</p>
    <div class="cmp-list" id="cmpList">${rows}</div>
    <div class="cmp-foot">
      <span class="cmp-count" id="cmpCount">${n} ${n === 1 ? 'month' : 'months'} selected</span>
      <button class="primary-btn" id="cmpRun"${n < 2 ? ' disabled' : ''}>${n >= 2 ? `Compare ${n} months` : 'Compare'}</button>
    </div>`;
  openSheet('Compare months', html);
  const sync = () => {
    sheetBody.querySelectorAll('[data-cmpmonth]').forEach((btn) => {
      const on = ui.compareSel.includes(btn.dataset.cmpmonth);
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.querySelector('.cmp-check').textContent = on ? '✓' : '';
    });
    const c = ui.compareSel.length;
    document.getElementById('cmpCount').textContent = `${c} ${c === 1 ? 'month' : 'months'} selected`;
    const run = document.getElementById('cmpRun');
    run.disabled = c < 2;
    run.textContent = c >= 2 ? `Compare ${c} months` : 'Compare';
  };
  sheetBody.querySelectorAll('[data-cmpmonth]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.cmpmonth;
      if (ui.compareSel.includes(k)) ui.compareSel = ui.compareSel.filter((m) => m !== k);
      else ui.compareSel.push(k);
      sync();
    });
  });
  document.getElementById('cmpRun').addEventListener('click', () => {
    if (ui.compareSel.length < 2) return;
    ui.compareMonths = ui.compareSel.slice().sort();
    closeSheet();
    renderComparePanel();
    const panel = document.getElementById('comparePanel');
    if (panel && !panel.hidden) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

function renderComparePanel() {
  const panel = document.getElementById('comparePanel');
  if (!panel) return;
  const months = (ui.compareMonths || []).filter((k) => /^\d{4}-\d{2}$/.test(k)).sort();
  if (months.length < 2) {
    panel.hidden = true;
    panel.innerHTML = '';
    return;
  }
  const now = new Date();
  const cur = monthKeyOfDate(now);
  const stats = months.map((k) => {
    const agg = aggregate(k, 'expense');
    const count = state.transactions.filter((t) => t.type === 'expense' && t.date.startsWith(k)).length;
    const dim = daysInMonth(k);
    const elapsed = k === cur ? Math.max(1, Math.min(now.getDate(), dim)) : dim;
    return { key: k, label: monthLabel(k), short: monthShortLabel(k), total: agg.total, rows: agg.rows, count, avg: agg.total / elapsed };
  });

  const monthCards = stats.map((s, i) => {
    const prev = i > 0 ? stats[i - 1] : null;
    let deltaHTML = '<span class="cmp-delta flat">First selected month</span>';
    if (prev) {
      const diff = s.total - prev.total;
      const dir = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat';
      const arrow = diff > 0 ? '▲' : diff < 0 ? '▼' : '•';
      const pctVal = prev.total > 0 ? Math.round((diff / prev.total) * 100) : null;
      const pct = pctVal === null ? '' : ` (${pctVal > 0 ? '+' : ''}${pctVal}%)`;
      deltaHTML = `<span class="cmp-delta ${dir}">${arrow} ${diff === 0 ? 'Same' : `${diff > 0 ? '+' : '-'}${money(diff)}${pct}`} vs ${esc(prev.short)}</span>`;
    }
    return `<div class="cmp-month-card">
      <p class="cmp-mc-name">${esc(s.label)}</p>
      <p class="cmp-mc-total num">${money(s.total)}</p>
      <p class="cmp-mc-sub">${s.count} ${s.count === 1 ? 'expense' : 'expenses'} · ${money(Math.round(s.avg))}/day avg</p>
      ${deltaHTML}
    </div>`;
  }).join('');

  const pairBlocks = [];
  for (let i = 1; i < stats.length; i++) {
    const prev = stats[i - 1];
    const curS = stats[i];
    const prevMap = new Map(prev.rows.map((r) => [r.cat, r.total]));
    const inc = curS.rows.map((r) => {
      const before = prevMap.get(r.cat) || 0;
      return { ...r, before, diff: r.total - before };
    }).filter((x) => x.diff > 0).sort((a, b) => b.diff - a.diff);
    pairBlocks.push(`<div class="cmp-pair">
      <p class="cmp-pair-title">${esc(curS.short)} vs ${esc(prev.short)}</p>
      ${inc.length ? inc.map((x) => `<div class="cmp-inc-row">
        <span class="tile" style="background:${x.soft}">${esc(x.emoji)}</span>
        <span class="cmp-inc-body">
          <span class="cmp-inc-name">${esc(x.label)} <span class="cmp-up">+${money(x.diff)}</span></span>
          <span class="cmp-inc-sub">${x.before > 0 ? `${money(x.before)} → ${money(x.total)}` : `New spending · ${money(x.total)}`}</span>
        </span>
        <span class="cmp-inc-ic" aria-hidden="true">↑</span>
      </div>`).join('') : '<p class="cmp-none">No category spending increased 🎉</p>'}
    </div>`);
  }

  const cats = new Map();
  for (const s of stats) for (const r of s.rows) if (!cats.has(r.cat)) cats.set(r.cat, r);
  const last = stats[stats.length - 1];
  const catRows = [...cats.values()].sort((a, b) => {
    const av = last.rows.find((r) => r.cat === a.cat)?.total || 0;
    const bv = last.rows.find((r) => r.cat === b.cat)?.total || 0;
    return bv - av;
  });
  const breakdown = catRows.length ? `<p class="cmp-section-title">Category breakdown</p>
    <div class="cmp-table-wrap"><table class="cmp-table">
      <thead><tr><th>Category</th>${stats.map((s) => `<th>${esc(s.short)}</th>`).join('')}</tr></thead>
      <tbody>${catRows.map((r) => `<tr>
        <td><span class="cmp-cat"><span>${esc(r.emoji)}</span>${esc(r.label)}</span></td>
        ${stats.map((s) => {
          const v = s.rows.find((x) => x.cat === r.cat)?.total || 0;
          return `<td class="num">${v ? money(v) : '—'}</td>`;
        }).join('')}
      </tr>`).join('')}
      <tr class="cmp-total-row"><td>Total spent</td>${stats.map((s) => `<td class="num">${money(s.total)}</td>`).join('')}</tr>
      </tbody>
    </table></div>` : '';

  const totalDiff = stats[stats.length - 1].total - stats[0].total;
  const firstShort = stats[0].short;
  const lastShort = stats[stats.length - 1].short;
  const overall = totalDiff > 0
    ? `Spending is up ${money(totalDiff)} from ${firstShort} to ${lastShort}.`
    : totalDiff < 0
      ? `Spending is down ${money(totalDiff)} from ${firstShort} to ${lastShort}.`
      : `Spending is the same in ${firstShort} and ${lastShort}.`;
  const increaseHTML = catRows.length
    ? `<p class="cmp-section-title">Where spending increased</p>${pairBlocks.join('')}`
    : '<p class="cmp-none">No expenses in the selected months yet.</p>';

  panel.hidden = false;
  panel.innerHTML = `<div class="compare-head">
      <div>
        <p class="field-label">Spending comparison</p>
        <h2 class="compare-title">${months.length} months compared</h2>
      </div>
      <button class="link" id="compareChange">Change months</button>
    </div>
    <p class="compare-summary">${esc(overall)}</p>
    <div class="cmp-month-grid">${monthCards}</div>
    ${increaseHTML}
    ${breakdown}`;
  const change = document.getElementById('compareChange');
  if (change) change.addEventListener('click', openComparePicker);
}

/* ============================ render: add ============================ */
function renderAdd() {
  document.querySelectorAll('#typeSeg .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.type === ui.type);
  });

  const isTransfer = ui.type === 'transfer';
  document.getElementById('pickCardMain').hidden = isTransfer;
  document.getElementById('pickCardTransfer').hidden = !isTransfer;
  document.getElementById('saveBtn').textContent = isTransfer ? 'Transfer money' : 'Save transaction';

  if (!isTransfer) {
    const cat = getCat(ui.category, ui.type);
    const catIcon = document.getElementById('catIcon');
    catIcon.textContent = cat.emoji;
    catIcon.style.background = cat.soft;
    document.getElementById('catVal').textContent = cat.label;

    const mode = modeDef(ui.mode) || Object.values(MODES)[0] || { badge: '₹', soft: '#F1F1F4', color: '#6F6F78', label: 'Cash' };
    const modeIcon = document.getElementById('modeIcon');
    modeIcon.textContent = mode.badge;
    modeIcon.style.background = mode.soft;
    modeIcon.style.color = mode.color;
    document.getElementById('modeVal').textContent = mode.label;
  }

  const fromA = state.accounts[ui.from] || {};
  const toA = state.accounts[ui.to] || {};
  document.getElementById('fromIcon').textContent = acctEmoji(fromA.kind);
  document.getElementById('toIcon').textContent = acctEmoji(toA.kind);
  document.getElementById('fromVal').textContent = fromA.name || 'Select account';
  document.getElementById('toVal').textContent = toA.name || 'Select account';

  const noteInput = document.getElementById('note');
  const tagsHint = document.getElementById('tagsHint');
  const hints = categoryHints(ui.type, ui.category);
  noteInput.placeholder = isTransfer ? 'e.g. Moving to savings' : hints.note;
  if (tagsHint) {
    tagsHint.textContent = isTransfer ? 'Optional labels for this transfer' : `Suggested for ${getCat(ui.category, ui.type).label}`;
  }
  renderTags();
}

function renderTags() {
  const wrap = document.getElementById('tagWrap');
  const quick = categoryHints(ui.type, ui.category).tags;
  const recent = usedTags(8).filter((tag) => !quick.includes(tag));
  const all = Array.from(new Set([...quick, ...recent, ...ui.tags]));
  wrap.innerHTML = all.map((tag) => {
    const on = ui.tags.includes(tag);
    return `<button type="button" class="tag ${on ? 'on' : ''}" data-tag="${esc(tag)}">${on ? '✓ ' : ''}${esc(tag)}${on ? ' <span style="opacity:.6">×</span>' : ''}</button>`;
  }).join('');
  wrap.querySelectorAll('.tag').forEach((el) => {
    el.addEventListener('click', () => {
      const tag = el.dataset.tag;
      if (ui.tags.includes(tag)) ui.tags = ui.tags.filter((t) => t !== tag);
      else if (ui.tags.length < 10) ui.tags.push(tag);
      else toast('Up to 10 tags per entry', '⚠️');
      renderTags();
    });
  });
}

function commitAddTag() {
  const input = document.getElementById('tagInput');
  if (!input) return;
  const tag = normalizeTag(input.value);
  input.value = '';
  if (!tag || ui.tags.includes(tag)) return;
  if (ui.tags.length >= 10) {
    toast('Up to 10 tags per entry', '⚠️');
    return;
  }
  ui.tags.push(tag);
  renderTags();
}

/* ============================ render: bills ============================ */
function billDueDate(key, day) {
  return `${key}-${pad(Math.min(day, daysInMonth(key)))}`;
}

function billMonthKey() {
  const cur = monthKeyOfDate(new Date());
  return ui.billMonth && /^\d{4}-\d{2}$/.test(ui.billMonth) ? ui.billMonth : cur;
}

function billAmountFor(bill, key) {
  if (bill.paid[key] && bill.paidAmt && Number.isFinite(Number(bill.paidAmt[key])) && Number(bill.paidAmt[key]) > 0) {
    return Number(bill.paidAmt[key]);
  }
  return bill.amount;
}

function renderBills() {
  const currentKey = monthKeyOfDate(new Date());
  const key = billMonthKey();
  const isCurrentMonth = key === currentKey;
  const completed = ui.billStatus === 'completed';
  document.querySelectorAll('#billSeg .seg-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.status === ui.billStatus);
  });
  const monthLabelEl = document.getElementById('billMonthLabel');
  if (monthLabelEl) monthLabelEl.textContent = monthLabel(key);

  const today = new Date().getDate();
  let bills = state.bills.filter((b) => (completed ? !!b.paid[key] : !b.paid[key]));
  const q = ui.billQuery.trim().toLowerCase();
  if (q) {
    bills = bills.filter((b) => {
      const label = getCat(b.category, 'expense').label;
      return `${b.name} ${label}`.toLowerCase().includes(q);
    });
  }
  bills.sort((a, b) => a.day - b.day);

  const sum = bills.reduce((s, b) => s + billAmountFor(b, key), 0);
  document.getElementById('billsSumLabel').textContent = completed
    ? (isCurrentMonth ? 'Paid this month' : `Paid · ${monthLabel(key)}`)
    : (isCurrentMonth ? 'Due this month' : `Due · ${monthLabel(key)}`);
  document.getElementById('billsSum').textContent = money(sum);

  const listEl = document.getElementById('billsList');
  listEl.innerHTML = bills.length
    ? bills.map((b) => {
      const overdue = !completed && (key < currentKey || (isCurrentMonth && b.day < today));
      const paidAmt = billAmountFor(b, key);
      const rateNote = b.paid[key] && paidAmt !== b.amount ? ` · Next ${money(b.amount)}` : '';
      const checkSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 13 4 4L19 7"/></svg>';
      return `
      <div class="bill-row">
        <button class="bill-open" data-bill="${esc(b.id)}">
          <span class="tile" style="background:${getCat(b.category, 'expense').soft}">${esc(b.emoji)}</span>
          <span class="bill-mid">
            <span class="bill-name">${esc(b.name)}</span>
            <span class="bill-sub">${overdue ? '<b class="flag-red">Overdue</b> · ' : ''}${completed ? 'Paid' : 'Monthly'}${rateNote}</span>
          </span>
          <span class="bill-right">
            <span class="bill-amt num">${money(paidAmt)}</span>
            <span class="bill-date">${dateLabel(billDueDate(key, b.day))}</span>
          </span>
        </button>
        ${completed
          ? `<span class="pay-btn done" aria-hidden="true">${checkSvg}</span>`
          : `<button class="pay-btn" data-pay="${esc(b.id)}" aria-label="Mark paid" title="Mark as paid">${checkSvg}</button>`}
      </div>`;
    }).join('')
    : `<div class="empty-note">${q ? 'No matching bills.' : completed
      ? (isCurrentMonth ? 'Nothing paid yet this month.' : `Nothing paid in ${monthLabel(key)}.`)
      : (isCurrentMonth ? 'No upcoming bills 🎉' : `No upcoming bills in ${monthLabel(key)}.`)}</div>`;
}

function markBillPaid(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return;
  const currentKey = monthKeyOfDate(new Date());
  const key = billMonthKey();
  if (bill.paid[key]) return;
  bill.paid[key] = true;
  if (!bill.paidAmt || typeof bill.paidAmt !== 'object') bill.paidAmt = {};
  bill.paidAmt[key] = bill.amount;
  const due = billDueDate(key, bill.day);
  const today = todayKey();
  const txDate = key > currentKey ? due : (due > today ? today : due);
  state.transactions.push({
    id: uid(),
    type: 'expense',
    amount: bill.amount,
    category: bill.category,
    mode: bill.mode || 'cash',
    note: bill.name,
    date: txDate,
    time: '09:00',
    tags: ['bill'],
  });
  saveState();
  toast(`Paid ${money(bill.amount)} — ${bill.name}`, bill.emoji || '✅');
  renderAll();
}

/* ============================ render: accounts ============================ */
function maskMoney(n) {
  return state.showBalance ? money2(n) : '₹ ••••';
}

function renderAccounts() {
  document.getElementById('showBal').checked = state.showBalance;
  document.getElementById('availBal').textContent = maskMoney(availableBalance());
  document.getElementById('availCredit').textContent = maskMoney(availableCredit());

  const groups = [
    { kind: 'bank', title: 'Bank Accounts', emoji: '🏦' },
    { kind: 'card', title: 'Credit Cards', emoji: '💳' },
    { kind: 'wallet', title: 'Wallets', emoji: '📱' },
    { kind: 'cash', title: 'Cash', emoji: '💵' },
  ];

  const wrap = document.getElementById('acctSections');
  wrap.innerHTML = groups.map((g) => {
    const accts = Object.values(state.accounts).filter((a) => a.kind === g.kind);
    if (!accts.length) return '';

    let headExtra = '';
    if (g.kind === 'card') {
      headExtra = `<div class="mini-seg">
        <button class="${ui.creditView === 'available' ? 'active' : ''}" data-credit="available">Available</button>
        <button class="${ui.creditView === 'outstanding' ? 'active' : ''}" data-credit="outstanding">Outstanding</button>
      </div>`;
    }

    const rows = accts.map((a) => {
      let amt;
      if (a.kind === 'card') {
        const avail = accountBalance(a.id);
        amt = ui.creditView === 'outstanding' ? (a.limit || 0) - avail : avail;
      } else {
        amt = accountBalance(a.id);
      }
      return `<button class="acct-row" data-acctopen="${esc(a.id)}">
        <span class="tile" style="background:var(--track)">${acctEmoji(a.kind)}</span>
        <span class="acct-row-name">${esc(a.name)}</span>
        <span class="acct-row-amt num">${maskMoney(amt)}</span>
        <svg class="acct-row-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>
      </button>`;
    }).join('');

    return `<section class="acct-section">
      <div class="acct-sec-head">
        <span class="acct-sec-title"><span>${g.emoji}</span>${g.title}</span>
        ${headExtra}
      </div>
      <div class="card acct-rows">${rows}</div>
    </section>`;
  }).join('');

  wrap.querySelectorAll('[data-credit]').forEach((b) => {
    b.addEventListener('click', () => {
      ui.creditView = b.dataset.credit;
      renderAccounts();
    });
  });
}

/* ============================ sheets ============================ */
const sheetBackdrop = document.getElementById('sheetBackdrop');
const sheetTitle = document.getElementById('sheetTitle');
const sheetBody = document.getElementById('sheetBody');

function openSheet(title, html) {
  sheetTitle.textContent = title;
  sheetBody.innerHTML = html;
  sheetBackdrop.classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeSheet() {
  sheetBackdrop.classList.remove('open');
  document.body.style.overflow = '';
}
document.getElementById('sheetClose').addEventListener('click', closeSheet);
sheetBackdrop.addEventListener('click', (e) => { if (e.target === sheetBackdrop) closeSheet(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

/* ============================ pickers + editors ============================ */
function catOptions(type, selected) {
  const defs = type === 'income' ? ICATS : CATS;
  return Object.entries(defs).map(([k, d]) => `<option value="${esc(k)}"${k === selected ? ' selected' : ''}>${esc(d.emoji)} ${esc(d.label)}</option>`).join('');
}

function modeOptions(selected) {
  return Object.entries(MODES).map(([k, m]) => `<option value="${esc(k)}"${k === selected ? ' selected' : ''}>${esc(m.label)}</option>`).join('');
}

function accountOptions(selected, excludeId) {
  return Object.entries(state.accounts)
    .filter(([id]) => id !== excludeId)
    .map(([id, a]) => `<option value="${esc(id)}"${id === selected ? ' selected' : ''}>${esc(a.name)}</option>`).join('');
}

function kindLabel(kind) {
  return kind === 'card' ? 'Credit card' : kind === 'wallet' ? 'Wallet / UPI' : kind === 'cash' ? 'Cash' : 'Bank account';
}

function createCategory(type, label, emoji) {
  const palette = CAT_PALETTE[Object.keys(state.cats[type]).length % CAT_PALETTE.length];
  const newKey = 'c' + uid();
  state.cats[type][newKey] = { label, emoji, color: palette.color, soft: palette.soft };
  applyCatalogs();
  return newKey;
}

function openCategoryPicker() {
  const type = ui.type === 'income' ? 'income' : 'expense';
  const defs = type === 'income' ? ICATS : CATS;
  const html = `<div class="sheet-grid">${Object.entries(defs).map(([k, d]) => `
    <button class="opt ${ui.category === k ? 'sel' : ''}" data-cat="${esc(k)}">
      <span class="tile" style="background:${d.soft}">${esc(d.emoji)}</span>
      <span class="opt-name">${esc(d.label)}</span>
    </button>`).join('')}</div>
    <button class="ghost-btn new-cat-btn" id="newCatFromPicker">+ Add new ${type === 'income' ? 'income' : 'expense'} category</button>`;
  openSheet(type === 'income' ? 'Income category' : 'Expense category', html);
  sheetBody.querySelectorAll('[data-cat]').forEach((el) => {
    el.addEventListener('click', () => {
      const prevType = ui.type;
      const prevCat = ui.category;
      ui.category = el.dataset.cat;
      pruneAddTags(prevType, prevCat, ui.type, ui.category);
      closeSheet();
      renderAdd();
    });
  });
  document.getElementById('newCatFromPicker').addEventListener('click', () => openQuickCatForm(type));
}

function openQuickCatForm(type) {
  const html = `<form class="sheet-form" id="quickCatForm">
    <label>Category name<input id="quickCatName" required maxlength="40" autocomplete="off" placeholder="e.g. Subscriptions" /></label>
    <label>Emoji<input id="quickCatEmoji" maxlength="8" autocomplete="off" value="✨" placeholder="✨" /></label>
    <button class="primary-btn" type="submit">Add category</button>
  </form>
  <button class="ghost-btn" id="quickCatBack" style="margin-top:10px">Back to categories</button>`;
  openSheet(type === 'income' ? 'New income category' : 'New expense category', html);
  const nameInput = document.getElementById('quickCatName');
  nameInput.focus();
  document.getElementById('quickCatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const label = asText(nameInput.value.trim(), 40);
    if (!label) return;
    const emoji = cleanEmoji(document.getElementById('quickCatEmoji').value, '✨');
    const prevType = ui.type;
    const prevCat = ui.category;
    const key = createCategory(type, label, emoji);
    if (ui.type === type) {
      ui.category = key;
      pruneAddTags(prevType, prevCat, ui.type, ui.category);
    }
    finalizeState();
    saveState();
    renderAll();
    closeSheet();
    toast(`Category "${label}" added`, emoji);
  });
  document.getElementById('quickCatBack').addEventListener('click', openCategoryPicker);
}

function openModePicker() {
  const html = `<div class="sheet-grid">${Object.entries(MODES).map(([k, m]) => `
    <button class="opt ${ui.mode === k ? 'sel' : ''}" data-pickmode="${esc(k)}">
      <span class="tile" style="background:${m.soft};color:#2a2a31;font-size:10.5px;font-weight:800">${esc(m.badge)}</span>
      <span>
        <span class="opt-name" style="display:block">${esc(m.label)}</span>
        <span class="opt-sub">${money(accountBalance(m.account))}</span>
      </span>
    </button>`).join('')}</div>`;
  openSheet('Payment mode', html);
  sheetBody.querySelectorAll('[data-pickmode]').forEach((el) => {
    el.addEventListener('click', () => {
      ui.mode = el.dataset.pickmode;
      closeSheet();
      renderAdd();
    });
  });
}

function openAccountPicker(which) {
  const list = Object.values(state.accounts).filter((a) => a.kind !== 'card');
  const current = which === 'from' ? ui.from : ui.to;
  const html = `<div style="display:flex;flex-direction:column;gap:6px">${list.map((a) => `
    <button class="opt ${current === a.id ? 'sel' : ''}" data-acct="${esc(a.id)}">
      <span class="tile" style="background:var(--track)">${acctEmoji(a.kind)}</span>
      <span>
        <span class="opt-name" style="display:block">${esc(a.name)}</span>
        <span class="opt-sub">${money(accountBalance(a.id))}</span>
      </span>
    </button>`).join('')}</div>`;
  openSheet(which === 'from' ? 'Transfer from' : 'Transfer to', html);
  sheetBody.querySelectorAll('[data-acct]').forEach((el) => {
    el.addEventListener('click', () => {
      if (which === 'from') ui.from = el.dataset.acct;
      else ui.to = el.dataset.acct;
      closeSheet();
      renderAdd();
    });
  });
}

function armDelete(btn, label, run) {
  let armed = false;
  btn.addEventListener('click', () => {
    if (!armed) {
      armed = true;
      btn.classList.add('armed');
      btn.textContent = 'Tap again to delete';
      return;
    }
    run();
  });
  btn.setAttribute('aria-label', label);
}

/* ---------- accounts ---------- */
function openAccountForm(id) {
  const acct = id ? state.accounts[id] : null;
  if (id && !acct) return;
  const isCard = acct ? acct.kind === 'card' : false;
  const html = `<form class="sheet-form" id="acctForm">
    <label>Account name<input id="acctName" required placeholder="e.g. SBI Savings" maxlength="30" autocomplete="off" value="${acct ? esc(acct.name) : ''}" /></label>
    <label>Type
      <select id="acctKind">
        <option value="bank"${acct && acct.kind === 'bank' ? ' selected' : ''}>Bank account</option>
        <option value="card"${acct && acct.kind === 'card' ? ' selected' : ''}>Credit card</option>
        <option value="wallet"${acct && acct.kind === 'wallet' ? ' selected' : ''}>Wallet / UPI</option>
        <option value="cash"${acct && acct.kind === 'cash' ? ' selected' : ''}>Cash</option>
      </select>
    </label>
    <label id="acctBalLabel"${isCard ? ' hidden' : ''}>Opening balance (₹)<input id="acctBal" type="number" min="0" step="1" value="${acct && acct.kind !== 'card' ? acct.base || 0 : 0}" /></label>
    <label id="acctLimitLabel"${isCard ? '' : ' hidden'}>Credit limit (₹)<input id="acctLimit" type="number" min="0" step="1" value="${isCard ? acct.limit || 0 : 50000}" /></label>
    <button class="primary-btn" type="submit">${acct ? 'Save changes' : 'Add account'}</button>
  </form>
  ${acct ? '<button class="danger-link" id="acctDelete">Delete account</button>' : ''}`;
  openSheet(acct ? 'Edit account' : 'Add account', html);

  const kindSel = document.getElementById('acctKind');
  const balLabel = document.getElementById('acctBalLabel');
  const limitLabel = document.getElementById('acctLimitLabel');
  kindSel.addEventListener('change', () => {
    const card = kindSel.value === 'card';
    balLabel.hidden = card;
    limitLabel.hidden = !card;
  });

  document.getElementById('acctForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = asText(document.getElementById('acctName').value.trim(), 30);
    if (!name) return;
    const kind = kindSel.value;
    if (acct) {
      acct.name = name;
      acct.kind = kind;
      if (kind === 'card') {
        acct.limit = Math.max(0, Math.round(asNum(document.getElementById('acctLimit').value, 0)));
        delete acct.base;
      } else {
        acct.base = Math.max(0, Math.round(asNum(document.getElementById('acctBal').value, 0)));
        delete acct.limit;
      }
      syncModeForAccount(acct);
      saveState();
      renderAll();
      closeSheet();
      toast('Account updated', '✅');
      return;
    }

    const newId = 'a' + uid();
    const account = { id: newId, name, kind };
    if (kind === 'card') account.limit = Math.max(0, Math.round(asNum(document.getElementById('acctLimit').value, 0)));
    else account.base = Math.max(0, Math.round(asNum(document.getElementById('acctBal').value, 0)));
    state.accounts[newId] = account;
    addModeForAccount(account);
    saveState();
    renderAll();
    closeSheet();
    toast(`Added ${name}`, acctEmoji(kind));
  });

  const del = document.getElementById('acctDelete');
  if (del) {
    armDelete(del, 'Delete account', () => {
      const usage = accountUsage(id);
      if (usage) {
        toast(`Can't delete — ${usage} ${usage === 1 ? 'entry uses' : 'entries use'} this account`, '⚠️');
        return;
      }
      if (Object.keys(state.accounts).length <= 1) {
        toast('Keep at least one account', '⚠️');
        return;
      }
      for (const key of Object.keys(state.modes)) {
        if (state.modes[key].account === id) delete state.modes[key];
      }
      delete state.accounts[id];
      if (ui.scope === id) ui.scope = 'all';
      if (ui.from === id || ui.to === id) {
        const left = Object.keys(state.accounts);
        ui.from = left[0] || '';
        ui.to = left[1] || left[0] || '';
      }
      finalizeState();
      saveState();
      renderAll();
      closeSheet();
      toast(`Deleted ${acct.name}`, '🗑️');
    });
  }
}

/* ---------- bills ---------- */
function openBillForm(id) {
  const bill = id ? state.bills.find((b) => b.id === id) : null;
  if (id && !bill) return;
  const day = bill ? bill.day : new Date().getDate();
  const html = `<form class="sheet-form" id="billForm">
    <label>Bill name<input id="billName" required placeholder="e.g. LIC premium" maxlength="30" autocomplete="off" value="${bill ? esc(bill.name) : ''}" /></label>
    <label>Amount (₹)<input id="billAmount" type="number" min="1" step="1" required placeholder="500" value="${bill ? bill.amount : ''}" /></label>
    <label>Due day of month<input id="billDay" type="number" min="1" max="31" value="${day}" required /></label>
    <label>Category
      <select id="billCat">${catOptions('expense', bill ? bill.category : 'bills')}</select>
    </label>
    <label>Payment mode
      <select id="billMode">${modeOptions(bill ? bill.mode : ui.mode)}</select>
    </label>
    <button class="primary-btn" type="submit">${bill ? 'Save changes' : 'Add bill'}</button>
  </form>
  ${bill ? '<button class="danger-link" id="billDelete">Delete bill</button>' : ''}
  <p class="sheet-note">${bill ? 'Amount changes apply to upcoming months. Months already paid keep the amount you paid.' : 'This bill repeats every month until you delete it.'}</p>`;
  openSheet(bill ? 'Edit scheduled bill' : 'Add scheduled bill', html);

  document.getElementById('billForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = asText(document.getElementById('billName').value.trim(), 30);
    const amount = Math.round(asNum(document.getElementById('billAmount').value, 0));
    const dayVal = Math.min(31, Math.max(1, Math.round(asNum(document.getElementById('billDay').value, 1))));
    const category = document.getElementById('billCat').value;
    const mode = document.getElementById('billMode').value;
    if (!name || !amount) {
      toast('Add a name and amount', '⚠️');
      return;
    }
    const emoji = getCat(category, 'expense').emoji;
    if (bill) {
      Object.assign(bill, { name, amount, day: dayVal, category, emoji, mode });
      toast('Bill updated — new amount applies to upcoming months', '✅');
    } else {
      state.bills.push({ id: 'b' + uid(), name, amount, day: dayVal, category, emoji, mode, paid: {}, paidAmt: {} });
      toast(`Added ${name} — repeats monthly`, emoji);
    }
    saveState();
    renderAll();
    closeSheet();
  });

  const del = document.getElementById('billDelete');
  if (del) {
    armDelete(del, 'Delete bill', () => {
      state.bills = state.bills.filter((b) => b.id !== id);
      saveState();
      renderAll();
      closeSheet();
      toast('Bill deleted — it will not repeat', '🗑️');
    });
  }
}

function openAddBill() {
  openBillForm(null);
}

/* ---------- transactions ---------- */
function openEditTx(id) {
  const t = state.transactions.find((x) => x.id === id);
  if (!t) return;
  const transfer = t.type === 'transfer';
  const html = `<form class="sheet-form" id="txForm">
    <label>Amount (₹)<input id="editAmount" type="number" min="0.01" step="0.01" required value="${t.amount}" /></label>
    <div class="form-row">
      <label>Date<input id="editDate" type="date" required value="${esc(t.date)}" /></label>
      <label>Time<input id="editTime" type="time" required value="${esc(t.time)}" /></label>
    </div>
    ${transfer ? `
      <label>From account<select id="editFrom">${accountOptions(t.from)}</select></label>
      <label>To account<select id="editTo">${accountOptions(t.to, t.from)}</select></label>
    ` : `
      <label>Category<select id="editCat">${catOptions(t.type, t.category)}</select></label>
      <label>Payment mode<select id="editMode">${modeOptions(t.mode)}</select></label>
    `}
    <label>Note<input id="editNote" maxlength="80" autocomplete="off" value="${esc(t.note || '')}" /></label>
    <div class="tags-block edit-tags">
      <span class="field-label tags-label">Tags <span class="field-optional">optional</span></span>
      <div class="tag-wrap" id="editTagWrap"></div>
      <div class="tag-add-row">
        <input id="editTagInput" placeholder="Add a tag (e.g. goa-trip)" maxlength="16" autocomplete="off" />
        <button type="button" class="tag-add-btn" id="editTagAdd">+ Add</button>
      </div>
    </div>
    <button class="primary-btn" type="submit">Save changes</button>
  </form>
  <button class="danger-link" id="txDelete">Delete entry</button>`;
  openSheet('Edit transaction', html);

  let editTags = Array.isArray(t.tags) ? t.tags.slice(0, 10) : [];
  let editCatKey = transfer ? '' : t.category;
  const editWrap = document.getElementById('editTagWrap');
  const editTagInput = document.getElementById('editTagInput');
  const renderEditTags = () => {
    const quick = transfer ? [] : categoryHints(t.type, editCatKey).tags;
    const recent = usedTags(6).filter((tag) => !quick.includes(tag));
    const all = Array.from(new Set([...quick, ...recent, ...editTags]));
    editWrap.innerHTML = all.map((tag) => {
      const on = editTags.includes(tag);
      return `<button type="button" class="tag ${on ? 'on' : ''}" data-edittag="${esc(tag)}">${on ? '✓ ' : ''}${esc(tag)}${on ? ' <span style="opacity:.6">×</span>' : ''}</button>`;
    }).join('');
    editWrap.querySelectorAll('[data-edittag]').forEach((el) => {
      el.addEventListener('click', () => {
        const tag = el.dataset.edittag;
        if (editTags.includes(tag)) editTags = editTags.filter((x) => x !== tag);
        else if (editTags.length < 10) editTags.push(tag);
        else toast('Up to 10 tags per entry', '⚠️');
        renderEditTags();
      });
    });
  };
  const commitEditTag = () => {
    const tag = normalizeTag(editTagInput.value);
    editTagInput.value = '';
    if (!tag || editTags.includes(tag)) return;
    if (editTags.length >= 10) {
      toast('Up to 10 tags per entry', '⚠️');
      return;
    }
    editTags.push(tag);
    renderEditTags();
  };
  editTagInput.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ',') return;
    e.preventDefault();
    commitEditTag();
  });
  document.getElementById('editTagAdd').addEventListener('click', commitEditTag);
  const editCatSel = document.getElementById('editCat');
  if (editCatSel) editCatSel.addEventListener('change', () => { editCatKey = editCatSel.value; renderEditTags(); });
  renderEditTags();

  document.getElementById('txForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const amount = Math.round(asNum(document.getElementById('editAmount').value, 0) * 100) / 100;
    if (!(amount > 0)) {
      toast('Enter an amount first', '⚠️');
      return;
    }
    t.amount = amount;
    t.date = document.getElementById('editDate').value || todayKey();
    t.time = document.getElementById('editTime').value || '12:00';
    t.note = asText(document.getElementById('editNote').value.trim(), 80);
    const pendingTag = normalizeTag(editTagInput.value);
    if (pendingTag && !editTags.includes(pendingTag) && editTags.length < 10) editTags.push(pendingTag);
    t.tags = editTags.slice(0, 10);
    if (transfer) {
      const from = document.getElementById('editFrom').value;
      const to = document.getElementById('editTo').value;
      if (from === to) {
        toast('Pick two different accounts', '⚠️');
        return;
      }
      t.from = from;
      t.to = to;
    } else {
      t.category = document.getElementById('editCat').value;
      t.mode = document.getElementById('editMode').value;
    }
    saveState();
    renderAll();
    closeSheet();
    toast('Entry updated', '✅');
  });

  armDelete(document.getElementById('txDelete'), 'Delete entry', () => {
    state.transactions = state.transactions.filter((x) => x.id !== id);
    saveState();
    renderAll();
    closeSheet();
    toast('Entry deleted', '🗑️');
  });
}

/* ============================ settings ============================ */
function settingsRow(key, emoji, title, sub) {
  return `<button class="set-row" data-set="${key}">
    <span class="set-ic">${emoji}</span>
    <span class="set-body"><span class="set-title">${esc(title)}</span><span class="set-sub">${esc(sub)}</span></span>
    <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>
  </button>`;
}

function openSettings() {
  const accountCount = Object.keys(state.accounts).length;
  const catCount = Object.keys(CATS).length + Object.keys(ICATS).length;
  const modeCount = Object.keys(MODES).length;
  const billCount = state.bills.filter((b) => !b.paid[monthKeyOfDate(new Date())]).length;
  const who = cloudUser ? `
    <div class="acct-who">
      <span class="acct-avatar">${cloudUser.photo ? `<img src="${esc(cloudUser.photo)}" alt="">` : (cloudUser.name ? cloudUser.name.trim().charAt(0).toUpperCase() : 'G')}</span>
      <span class="acct-body">
        <span class="acct-who-name">${esc(cloudUser.name || 'Google account')}</span>
        <span class="acct-who-mail">${esc(cloudUser.email || '')}</span>
      </span>
    </div>
  ` : '';
  const installRow = isStandalone() ? '' : settingsRow('install', '📲', 'Install app', 'Add Paisa to your home screen');
  const signOutRow = cloudUser ? settingsRow('signout', '🚪', 'Sign out', 'Stop using this browser; entries stay in your Google account') : null;
  const html = `<div class="set-list">
    ${who}
    ${settingsRow('profile', '👤', 'Profile & budget', `${state.name} · ${money(state.budget)} / month`)}
    ${settingsRow('accounts', '🏦', 'Accounts', `${accountCount} ${accountCount === 1 ? 'account' : 'accounts'}`)}
    ${settingsRow('cats', '🏷️', 'Categories', `${catCount} categories`)}
    ${settingsRow('modes', '💳', 'Payment modes', `${modeCount} ways to pay`)}
    ${settingsRow('bills', '📅', 'Scheduled bills', billCount ? `${billCount} coming up` : 'None upcoming')}
    ${settingsRow('data', '💾', 'Backup & data', 'Export, restore or start over')}
    ${installRow}
    ${signOutRow || ''}
  </div>
  <p class="sheet-note">Your entries are saved to your account and stay in sync. Use a backup for an offline copy.</p>`;
  openSheet('Settings', html);

  sheetBody.querySelectorAll('[data-set]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.set;
      if (key === 'profile') openProfile();
      if (key === 'accounts') openManageAccounts();
      if (key === 'cats') openManageCats('expense');
      if (key === 'modes') openManageModes();
      if (key === 'bills') { ui.billMonth = null; closeSheet(); switchTab('bills'); }
      if (key === 'data') openDataSheet();
      if (key === 'install') openInstallSheet();
    });
  });
  const signOutBtn = sheetBody.querySelector('[data-set="signout"]');
  if (signOutBtn) {
    signOutBtn.addEventListener('click', async () => {
      if (!window.PaisaCloud) return;
      signOutBtn.disabled = true;
      try {
        await window.PaisaCloud.signOut();
      } catch (e) { /* sign out must proceed regardless */ }
      try { localStorage.removeItem(LS_KEY); } catch (e) { /* noop */ }
      location.reload();
    });
  }
}

function openProfile() {
  const html = `<form class="sheet-form" id="profileForm">
    <label>Your name<input id="profileName" maxlength="20" autocomplete="off" value="${esc(state.name === 'Friend' ? '' : state.name)}" placeholder="Your name" /></label>
    <label>Monthly budget (₹)<input id="profileBudget" type="number" min="0" step="100" value="${state.budget}" /></label>
    <button class="primary-btn" type="submit">Save changes</button>
  </form>
  <button class="ghost-btn" id="startOverBtn" style="margin-top:12px">Start over with fresh or sample data</button>
  <p class="sheet-note">Your name is shown on the Home screen. Your monthly budget is saved with your profile.</p>`;
  openSheet('Profile & budget', html);

  document.getElementById('profileForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.name = asText(document.getElementById('profileName').value.trim(), 20) || 'Friend';
    state.budget = Math.max(0, Math.round(asNum(document.getElementById('profileBudget').value, 0)));
    saveState();
    renderAll();
    closeSheet();
    toast('Profile updated', '✅');
  });
  document.getElementById('startOverBtn').addEventListener('click', () => {
    closeSheet();
    showWelcome();
  });
}

function openManageAccounts() {
  const rows = Object.values(state.accounts).map((a) => `
    <button class="manage-row" data-editacct="${esc(a.id)}">
      <span class="tile" style="background:var(--track)">${acctEmoji(a.kind)}</span>
      <span class="manage-body">
        <span class="manage-name">${esc(a.name)}</span>
        <span class="manage-sub">${esc(kindLabel(a.kind))} · ${maskMoney(accountBalance(a.id))}</span>
      </span>
      <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>
    </button>`).join('');
  const html = `<div class="manage-list">${rows}</div>
    <button class="primary-btn" id="manageAddAcct">+ Add account</button>
    <p class="sheet-note">Tap an account to rename it, change its opening balance or delete it. An account with entries cannot be deleted.</p>`;
  openSheet('Accounts', html);

  sheetBody.querySelectorAll('[data-editacct]').forEach((btn) => {
    btn.addEventListener('click', () => openAccountForm(btn.dataset.editacct));
  });
  document.getElementById('manageAddAcct').addEventListener('click', () => openAccountForm(null));
}

function moveCategory(type, key, delta) {
  const entries = Object.entries(state.cats[type]);
  const i = entries.findIndex(([k]) => k === key);
  const j = i + delta;
  if (i < 0 || j < 0 || j >= entries.length) return false;
  [entries[i], entries[j]] = [entries[j], entries[i]];
  state.cats[type] = Object.fromEntries(entries);
  applyCatalogs();
  saveState();
  renderAll();
  return true;
}

function openManageCats(type) {
  const defs = type === 'income' ? ICATS : CATS;
  const entries = Object.entries(defs);
  const rows = entries.map(([key, d], i) => {
    const usage = categoryUsage(type, key);
    const system = key === 'other' || key === 'salary';
    return `<div class="manage-row cat-row-manage">
      <button class="cat-open" data-editcat="${esc(key)}">
        <span class="tile" style="background:${d.soft}">${esc(d.emoji)}</span>
        <span class="manage-body">
          <span class="manage-name">${esc(d.label)}</span>
          <span class="manage-sub">${usage ? `${usage} ${usage === 1 ? 'entry' : 'entries'}` : system ? 'Fallback category' : 'Not used yet'}</span>
        </span>
        <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>
      </button>
      <span class="cat-move">
        <button type="button" data-movecat="up" data-catkey="${esc(key)}" aria-label="Move ${esc(d.label)} up" title="Move up"${i === 0 ? ' disabled' : ''}>↑</button>
        <button type="button" data-movecat="down" data-catkey="${esc(key)}" aria-label="Move ${esc(d.label)} down" title="Move down"${i === entries.length - 1 ? ' disabled' : ''}>↓</button>
      </span>
    </div>`;
  }).join('');

  const html = `<div class="seg">
      <button class="seg-btn ${type === 'expense' ? 'active' : ''}" data-cattype="expense">Spending</button>
      <button class="seg-btn ${type === 'income' ? 'active' : ''}" data-cattype="income">Income</button>
    </div>
    <div class="manage-list">${rows}</div>
    <button class="primary-btn" id="manageAddCat">+ Add category</button>
    <p class="sheet-note">Tap any category to rename it, change its emoji or delete it. Categories used by entries are protected. Use ↑ ↓ to rearrange the order categories appear in.</p>`;
  openSheet(type === 'income' ? 'Income categories' : 'Spending categories', html);

  sheetBody.querySelectorAll('[data-cattype]').forEach((btn) => {
    btn.addEventListener('click', () => openManageCats(btn.dataset.cattype));
  });
  sheetBody.querySelectorAll('[data-editcat]').forEach((btn) => {
    btn.addEventListener('click', () => openCatForm(type, btn.dataset.editcat));
  });
  sheetBody.querySelectorAll('[data-movecat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const moved = moveCategory(type, btn.dataset.catkey, btn.dataset.movecat === 'up' ? -1 : 1);
      if (!moved) return;
      const scroll = sheetBody.scrollTop;
      openManageCats(type);
      sheetBody.scrollTop = scroll;
    });
  });
  document.getElementById('manageAddCat').addEventListener('click', () => openCatForm(type, null));
}

function openCatForm(type, key) {
  const defs = type === 'income' ? ICATS : CATS;
  const existing = key ? defs[key] : null;
  if (key && !existing) return;
  const system = key === 'other' || key === 'salary';
  const usage = key ? categoryUsage(type, key) : 0;
  const html = `<form class="sheet-form" id="catForm">
    <label>Name<input id="catName" required maxlength="40" autocomplete="off" value="${existing ? esc(existing.label) : ''}" placeholder="e.g. Subscriptions" /></label>
    <label>Emoji<input id="catEmoji" maxlength="8" autocomplete="off" value="${existing ? esc(existing.emoji) : '✨'}" placeholder="✨" /></label>
    <button class="primary-btn" type="submit">${existing ? 'Save changes' : 'Add category'}</button>
  </form>
  ${existing && !system ? '<button class="danger-link" id="catDelete">Delete category</button>' : ''}
  <p class="sheet-note">${usage ? `${usage} ${usage === 1 ? 'entry uses' : 'entries use'} this category. You can rename it, but not delete it.` : system ? 'This is a fallback category, so it cannot be deleted.' : 'This category is not used by any entry.'}</p>`;
  openSheet(existing ? 'Edit category' : 'New category', html);

  document.getElementById('catForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const label = asText(document.getElementById('catName').value.trim(), 40);
    if (!label) return;
    const emoji = cleanEmoji(document.getElementById('catEmoji').value, '✨');
    if (existing) {
      state.cats[type][key] = { ...state.cats[type][key], label, emoji };
      toast('Category updated', '✅');
    } else {
      const newKey = createCategory(type, label, emoji);
      if (ui.type === type && !existing) {
        const prevCat = ui.category;
        ui.category = newKey;
        pruneAddTags(ui.type, prevCat, ui.type, newKey);
      }
      toast('Category added', emoji);
    }
    applyCatalogs();
    saveState();
    renderAll();
    openManageCats(type);
  });

  const del = document.getElementById('catDelete');
  if (del) {
    armDelete(del, 'Delete category', () => {
      if (usage) {
        toast(`Can't delete — ${usage} ${usage === 1 ? 'entry uses' : 'entries use'} it`, '⚠️');
        return;
      }
      delete state.cats[type][key];
      applyCatalogs();
      if (ui.category === key) ui.category = Object.keys(type === 'income' ? ICATS : CATS)[0] || 'other';
      finalizeState();
      saveState();
      renderAll();
      openManageCats(type);
      toast('Category deleted', '🗑️');
    });
  }
}

function openManageModes() {
  const rows = Object.entries(MODES).map(([key, m]) => {
    const usage = modeUsage(key);
    return `<button class="manage-row" data-editmode="${esc(key)}">
      <span class="tile" style="background:${m.soft};color:#2a2a31;font-size:11px;font-weight:800">${esc(m.badge)}</span>
      <span class="manage-body">
        <span class="manage-name">${esc(m.label)}</span>
        <span class="manage-sub">${state.accounts[m.account] ? esc(state.accounts[m.account].name) : 'No account'}${usage ? ` · ${usage} ${usage === 1 ? 'entry' : 'entries'}` : ''}</span>
      </span>
      <svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m9 6 6 6-6 6"/></svg>
    </button>`;
  }).join('');
  const html = `<div class="manage-list">${rows}</div>
    <button class="primary-btn" id="manageAddMode">+ Add payment mode</button>
    <p class="sheet-note">A payment mode is how money leaves an account — UPI, card, cash. Each new account gets one automatically.</p>`;
  openSheet('Payment modes', html);

  sheetBody.querySelectorAll('[data-editmode]').forEach((btn) => {
    btn.addEventListener('click', () => openModeForm(btn.dataset.editmode));
  });
  document.getElementById('manageAddMode').addEventListener('click', () => openModeForm(null));
}

function openModeForm(key) {
  const existing = key ? MODES[key] : null;
  if (key && !existing) return;
  const usage = key ? modeUsage(key) : 0;
  const accounts = Object.values(state.accounts);
  if (!accounts.length) {
    toast('Add an account first', '⚠️');
    return;
  }
  const html = `<form class="sheet-form" id="modeForm">
    <label>Name<input id="modeName" required maxlength="30" autocomplete="off" value="${existing ? esc(existing.label) : ''}" placeholder="e.g. PhonePe" /></label>
    <label>Short badge<input id="modeBadge" maxlength="3" autocomplete="off" value="${existing ? esc(existing.badge) : ''}" placeholder="PP" /></label>
    <label>Linked account
      <select id="modeAccount">${accounts.map((a) => `<option value="${esc(a.id)}"${existing && existing.account === a.id ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</select>
    </label>
    <button class="primary-btn" type="submit">${existing ? 'Save changes' : 'Add payment mode'}</button>
  </form>
  ${existing ? '<button class="danger-link" id="modeDelete">Delete payment mode</button>' : ''}
  <p class="sheet-note">${usage ? `${usage} ${usage === 1 ? 'entry uses' : 'entries use'} this mode, so it cannot be deleted.` : 'Deleting a mode only hides it from the picker.'}</p>`;
  openSheet(existing ? 'Edit payment mode' : 'New payment mode', html);

  document.getElementById('modeForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const label = asText(document.getElementById('modeName').value.trim(), 30);
    if (!label) return;
    const account = document.getElementById('modeAccount').value;
    const badge = Array.from(document.getElementById('modeBadge').value.trim()).slice(0, 3).join('') || accountInitials(label);
    if (existing) {
      state.modes[key] = { ...state.modes[key], label, badge, account };
      toast('Payment mode updated', '✅');
    } else {
      const newKey = 'm' + uid();
      state.modes[newKey] = { label, badge, account, color: '#6F6F78', soft: '#F1F1F4' };
      if (ui.mode === '') ui.mode = newKey;
      toast('Payment mode added', '💳');
    }
    applyCatalogs();
    saveState();
    renderAll();
    openManageModes();
  });

  const del = document.getElementById('modeDelete');
  if (del) {
    armDelete(del, 'Delete payment mode', () => {
      if (usage) {
        toast(`Can't delete — ${usage} ${usage === 1 ? 'entry uses' : 'entries use'} it`, '⚠️');
        return;
      }
      if (Object.keys(MODES).length <= 1) {
        toast('Keep at least one payment mode', '⚠️');
        return;
      }
      delete state.modes[key];
      if (ui.mode === key) ui.mode = Object.keys(MODES)[0] || '';
      finalizeState();
      saveState();
      renderAll();
      openManageModes();
      toast('Payment mode deleted', '🗑️');
    });
  }
}

function openDataSheet() {
  const html = `<div style="display:flex;flex-direction:column;gap:10px">
    <button class="primary-btn" id="exportBtn">Download a backup</button>
    <label class="ghost-btn" style="display:grid;place-items:center;cursor:pointer">Restore from a backup<input id="importFile" type="file" accept=".json,application/json" hidden /></label>
    <button class="ghost-btn" id="startOverBtn2">Start over</button>
    <button class="danger-link" id="eraseBtn">Erase everything on this device</button>
  </div>
  <p class="sheet-note">A backup is a small JSON file with your accounts, entries, bills and settings. Restoring replaces what is here now.</p>`;
  openSheet('Backup & data', html);

  document.getElementById('exportBtn').addEventListener('click', downloadBackup);
  document.getElementById('importFile').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) restoreBackup(file);
    e.target.value = '';
  });
  document.getElementById('startOverBtn2').addEventListener('click', () => {
    closeSheet();
    showWelcome();
  });
  armDelete(document.getElementById('eraseBtn'), 'Erase everything', () => {
    resetApp();
  });
}

function downloadBackup() {
  const payload = {
    app: 'paisa',
    version: 1,
    exportedAt: new Date().toISOString(),
    state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `paisa-backup-${todayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  toast('Backup downloaded', '💾');
}

async function restoreBackup(file) {
  try {
    const parsed = JSON.parse(await file.text());
    const raw = parsed && parsed.state ? parsed.state : parsed;
    if (!raw || typeof raw !== 'object' || (!raw.accounts && !Array.isArray(raw.transactions))) {
      throw new Error('not a paisa backup');
    }
    const next = normalizeState(raw);
    next.onboarded = true;
    state = next;
    finalizeState();
    saveState();
    closeSheet();
    ui.homeMonth = null;
    ui.billMonth = null;
    ui.compareMonths = [];
    ui.compareSel = [];
    renderAll();
    switchTab('home');
    toast('Backup restored', '✅');
  } catch (e) {
    toast('That file is not a Paisa backup', '⚠️');
  }
}

/* ============================ toast ============================ */
let toastTimer = null;
function toast(msg, emoji, action) {
  const el = document.getElementById('toast');
  document.getElementById('toastMsg').textContent = msg;
  document.getElementById('toastIcon').textContent = emoji || '✅';
  const act = document.getElementById('toastAct');
  act.hidden = !action;
  if (action) {
    act.textContent = action.label;
    act.onclick = () => {
      act.hidden = true;
      action.fn();
    };
  }
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3800);
}

/* ============================ tabs ============================ */
const tabbar = document.getElementById('tabbar');
const tabInk = document.getElementById('tabInk');
const tabs = Array.from(tabbar.querySelectorAll('.tab'));

function switchTab(t) {
  ui.tab = t;
  tabs.forEach((b) => b.classList.toggle('active', b.dataset.tab === t));
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('is-active'));
  const view = document.getElementById('view-' + t);
  if (view) view.classList.add('is-active');
  const idx = Math.max(0, tabs.findIndex((b) => b.dataset.tab === t));
  tabInk.style.setProperty('--i', idx);

  if (t === 'home') renderHome();
  if (t === 'stats') renderStats();
  if (t === 'add') renderAdd();
  if (t === 'bills') renderBills();
  if (t === 'accounts') renderAccounts();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

tabs.forEach((b) => b.addEventListener('click', () => {
  if (b.dataset.tab === 'home') ui.homeMonth = null;
  if (b.dataset.tab === 'bills') ui.billMonth = null;
  switchTab(b.dataset.tab);
}));
document.querySelectorAll('[data-tab]').forEach((el) => {
  if (el.classList.contains('tab')) return;
  el.addEventListener('click', () => {
    if (el.id === 'billsMiniViewAll') {
      const k = homeMonthKey();
      ui.billMonth = k === monthKeyOfDate(new Date()) ? null : k;
    }
    switchTab(el.dataset.tab);
  });
});

/* ============================ home events ============================ */
document.getElementById('homePrev').addEventListener('click', () => {
  ui.homeMonth = shiftMonth(homeMonthKey(), -1);
  ui.showAll = false;
  renderHome();
});
document.getElementById('homeNext').addEventListener('click', () => {
  ui.homeMonth = shiftMonth(homeMonthKey(), 1);
  ui.showAll = false;
  renderHome();
});
document.getElementById('homeMonthLabel').addEventListener('click', () => openMonthHistory('home'));

document.querySelectorAll('[data-quick]').forEach((b) => {
  b.addEventListener('click', () => {
    const prevType = ui.type;
    const prevCat = ui.category;
    ui.type = b.dataset.quick;
    ui.category = ui.type === 'income' ? 'salary' : 'food';
    pruneAddTags(prevType, prevCat, ui.type, ui.category);
    switchTab('add');
  });
});

const searchWrap = document.getElementById('searchWrap');
document.getElementById('searchBtn').addEventListener('click', () => {
  searchWrap.classList.toggle('open');
  if (searchWrap.classList.contains('open')) {
    document.getElementById('txSearch').focus();
  } else {
    document.getElementById('txSearch').value = '';
    ui.search = '';
    renderTxList();
  }
});
document.getElementById('txSearch').addEventListener('input', (e) => {
  ui.search = e.target.value;
  renderTxList();
});

document.getElementById('seeAll').addEventListener('click', () => {
  ui.showAll = !ui.showAll;
  document.getElementById('seeAll').textContent = ui.showAll ? 'Show less' : 'See all';
  renderTxList();
});

document.getElementById('txList').addEventListener('click', (e) => {
  const tagEl = e.target.closest('[data-tag]');
  if (tagEl) {
    e.preventDefault();
    openTagSheet(tagEl.dataset.tag);
    return;
  }
  const row = e.target.closest('[data-tx]');
  if (row) openEditTx(row.dataset.tx);
});

const hiName = document.getElementById('hiName');
hiName.addEventListener('click', () => {
  hiName.contentEditable = 'true';
  hiName.focus();
  const range = document.createRange();
  range.selectNodeContents(hiName);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
});
hiName.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    hiName.blur();
  }
});
hiName.addEventListener('blur', () => {
  hiName.contentEditable = 'false';
  const v = hiName.textContent.trim().slice(0, 20);
  state.name = v || 'Friend';
  saveState();
  renderHome();
});

/* ============================ stats events ============================ */
document.getElementById('mPrev').addEventListener('click', () => {
  state.viewMonth = shiftMonth(state.viewMonth, -1);
  ui.selectedCat = null;
  saveState();
  renderStats();
});
document.getElementById('mNext').addEventListener('click', () => {
  state.viewMonth = shiftMonth(state.viewMonth, 1);
  ui.selectedCat = null;
  saveState();
  renderStats();
});
document.querySelectorAll('#statsSeg .seg-btn').forEach((b) => {
  b.addEventListener('click', () => {
    ui.statsMode = b.dataset.mode;
    ui.selectedCat = null;
    renderStats();
  });
});
document.getElementById('monthLabel').addEventListener('click', () => openMonthHistory('stats'));
document.getElementById('openHistoryBtn').addEventListener('click', () => openMonthHistory('stats'));
document.getElementById('openCompareBtn').addEventListener('click', openComparePicker);

/* ============================ add events ============================ */
document.querySelectorAll('#typeSeg .seg-btn').forEach((b) => {
  b.addEventListener('click', () => {
    const prevType = ui.type;
    const prevCat = ui.category;
    ui.type = b.dataset.type;
    const defs = ui.type === 'income' ? ICATS : CATS;
    if (!defs[ui.category]) ui.category = Object.keys(defs)[0] || (ui.type === 'income' ? 'salary' : 'other');
    pruneAddTags(prevType, prevCat, ui.type, ui.category);
    renderAdd();
  });
});

document.getElementById('amount').addEventListener('input', (e) => {
  let v = e.target.value.replace(/[^0-9.]/g, '');
  const parts = v.split('.');
  if (parts.length > 2) v = parts[0] + '.' + parts.slice(1).join('');
  e.target.value = v;
});

document.querySelectorAll('.quick-amts button').forEach((b) => {
  b.addEventListener('click', () => {
    const inp = document.getElementById('amount');
    const cur = parseFloat(inp.value) || 0;
    inp.value = String(cur + Number(b.dataset.amt));
    inp.focus();
  });
});

document.getElementById('pickCategory').addEventListener('click', openCategoryPicker);
document.getElementById('pickMode').addEventListener('click', openModePicker);
document.getElementById('pickFrom').addEventListener('click', () => openAccountPicker('from'));
document.getElementById('pickTo').addEventListener('click', () => openAccountPicker('to'));

document.getElementById('tagInput').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' && e.key !== ',') return;
  e.preventDefault();
  commitAddTag();
});
document.getElementById('tagAdd').addEventListener('click', commitAddTag);

document.getElementById('saveBtn').addEventListener('click', () => {
  const amount = Math.round((parseFloat(document.getElementById('amount').value) || 0) * 100) / 100;
  if (!amount || amount <= 0) {
    toast('Enter an amount first', '⚠️');
    return;
  }
  const date = document.getElementById('txDate').value || todayKey();
  const time = document.getElementById('txTime').value || '12:00';
  const note = document.getElementById('note').value.trim();
  const pendingTag = normalizeTag(document.getElementById('tagInput').value);
  if (pendingTag && !ui.tags.includes(pendingTag) && ui.tags.length < 10) ui.tags.push(pendingTag);
  const tags = ui.tags.slice();

  if (ui.type === 'transfer') {
    if (ui.from === ui.to) {
      toast('Pick two different accounts', '⚠️');
      return;
    }
    state.transactions.push({
      id: uid(), type: 'transfer', amount,
      from: ui.from, to: ui.to,
      note: note || 'Transfer', date, time, tags,
    });
    toast(`Transferred ${money(amount)}`, '🔁');
  } else {
    const def = getCat(ui.category, ui.type);
    state.transactions.push({
      id: uid(), type: ui.type, amount,
      category: ui.category, mode: ui.mode,
      note: note || def.label, date, time, tags,
    });
    toast(`${ui.type === 'income' ? 'Income' : 'Expense'} ${money2(amount)} saved`, def.emoji);
  }

  saveState();
  document.getElementById('amount').value = '';
  document.getElementById('note').value = '';
  document.getElementById('tagInput').value = '';
  ui.tags = [];
  ui.homeMonth = null;
  renderAll();
  switchTab('home');
});

/* ============================ bills events ============================ */
document.querySelectorAll('#billSeg .seg-btn').forEach((b) => {
  b.addEventListener('click', () => {
    ui.billStatus = b.dataset.status;
    renderBills();
  });
});
document.getElementById('billPrev').addEventListener('click', () => {
  ui.billMonth = shiftMonth(billMonthKey(), -1);
  renderBills();
});
document.getElementById('billNext').addEventListener('click', () => {
  ui.billMonth = shiftMonth(billMonthKey(), 1);
  renderBills();
});
document.getElementById('billMonthLabel').addEventListener('click', () => openMonthHistory('bills'));
document.getElementById('billSearch').addEventListener('input', (e) => {
  ui.billQuery = e.target.value;
  renderBills();
});
document.getElementById('addBillBtn').addEventListener('click', openAddBill);
document.getElementById('billsList').addEventListener('click', (e) => {
  const pay = e.target.closest('[data-pay]');
  if (pay) {
    e.stopPropagation();
    markBillPaid(pay.dataset.pay);
    return;
  }
  const row = e.target.closest('[data-bill]');
  if (row) openBillForm(row.dataset.bill);
});

/* ============================ accounts events ============================ */
document.getElementById('showBal').addEventListener('change', (e) => {
  state.showBalance = e.target.checked;
  saveState();
  renderAccounts();
});
document.getElementById('addAcctBtn').addEventListener('click', () => openAccountForm(null));
document.getElementById('acctSections').addEventListener('click', (e) => {
  const row = e.target.closest('[data-acctopen]');
  if (row) openAccountForm(row.dataset.acctopen);
});

/* ============================ settings ============================ */
document.getElementById('settingsBtn').addEventListener('click', openSettings);

/* ============================ reminders ============================ */
function sendReminder() {
  toast('No entry today — log today’s spends in 10 seconds.', '📝', {
    label: 'Log now',
    fn: () => switchTab('add'),
  });
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification('Paisa', { body: "Don't forget to log today's spending.", tag: 'paisa-reminder' });
    } catch (e) { /* ignore */ }
  }
}

function checkReminder() {
  const tk = todayKey();
  if (state.lastReminder === tk || hasToday()) return;
  state.lastReminder = tk;
  saveState();
  sendReminder();
}

document.getElementById('bellBtn').addEventListener('click', async () => {
  if (!('Notification' in window)) {
    toast('This browser does not support notifications', '🔔');
    return;
  }
  if (Notification.permission === 'granted') {
    toast('Notifications are on', '🔔');
    return;
  }
  const p = await Notification.requestPermission();
  toast(p === 'granted' ? 'Notifications on — reminders enabled' : 'Notifications are off', '🔔');
});

/* ============================ sign-in + cloud ============================ */
const authGate = document.getElementById('authGate');
const authStatus = document.getElementById('authStatus');
const authCode = document.getElementById('authCode');
const authRetry = document.getElementById('authRetry');
const googleBtn = document.getElementById('googleSignIn');

let cloudUser = null;
let cloudMode = 'checking'; /* checking | signed-out | signed-in | blocked */
let cloudWarned = false;
let sessionUid = null;
let sessionStarted = false;

function gateStatus(text, isError, code) {
  if (!authStatus) return;
  authStatus.textContent = text || '';
  authStatus.classList.toggle('error', Boolean(isError));
  if (authCode) {
    authCode.textContent = code ? 'Code: ' + code : '';
    authCode.hidden = !code;
  }
}

function gateButtons(signIn, retry) {
  if (googleBtn) googleBtn.hidden = !signIn;
  if (authRetry) authRetry.hidden = !retry;
  if (googleBtn) googleBtn.disabled = false;
}

function openGate(status, isError, code) {
  if (!authGate) return;
  authGate.hidden = false;
  document.body.style.overflow = 'hidden';
  gateStatus(status, isError, code);
}

function closeGate() {
  if (!authGate) return;
  authGate.hidden = true;
  document.body.style.overflow = '';
}

function cloudErrorMessage(err) {
  const code = String((err && (err.code || err.message)) || '');
  if (/popup-blocked/.test(code)) return 'Your browser blocked the Google window. Allow pop-ups for this site, then try again.';
  if (/popup-closed-by-user|cancelled-popup-request/.test(code)) return 'Sign-in was closed before it finished. Try again.';
  if (/unauthorized-domain/.test(code)) return 'This web address is not allowed to sign in yet. Add it under Firebase → Authentication → Settings → Authorized domains.';
  if (/operation-not-allowed|configuration-not-found|identity provider/i.test(code)) return 'Google sign-in is not switched on for this project yet. Open Firebase → Authentication → Sign-in method, add Google, and save. Then try again.';
  if (/api-key-not-valid|invalid-api-key/.test(code)) return 'This app’s sign-in key is not accepted. Check the Firebase web app configuration.';
  if (/too-many-requests/.test(code)) return 'Google is limiting sign-in attempts right now. Wait a minute, then try again.';
  if (/network-request-failed|offline|unavailable/.test(code)) return 'Could not reach your account. Check your internet connection and try again.';
  if (/permission|insufficient|unauthenticated/.test(code)) return 'Signed in, but your saved entries could not be opened. Check the Firestore rules.';
  if (/internal-error/.test(code)) return 'Google could not finish the sign-in. Reload the page and try again.';
  return 'Something went wrong while signing in. Please try again.';
}

/* Short, copyable code for the small line under the message. */
function cloudErrorCode(err) {
  const code = String((err && (err.code || '')) || '');
  return code.startsWith('auth/') || code.startsWith('firestore/') ? code : '';
}

async function enterAccount(user) {
  if (!user) return;
  if (sessionUid === user.uid) return;
  sessionUid = user.uid;
  cloudUser = user;
  cloudMode = 'signed-in';

  openGate('Opening your entries…');
  gateButtons(false, false);

  let remote = null;
  let reachable = true;
  let loadError = null;
  try {
    remote = await window.PaisaCloud.load();
  } catch (err) {
    reachable = false;
    loadError = err;
  }

  if (remote && remote.payload && typeof remote.payload === 'object') {
    state = normalizeState(remote.payload);
    state.onboarded = true;
    state.viewMonth = state.viewMonth || monthKeyOfDate(new Date());
    finalizeState();
    persistLocal();
    ui.homeMonth = null;
    ui.billMonth = null;
    renderAll();
    switchTab('home');
    closeGate();
    checkReminder();
    toast(`Welcome back${state.name && state.name !== 'Friend' ? ', ' + state.name : ''}`, '👋');
    return;
  }

  if (state.onboarded) {
    /* First sign-in on a browser that already has entries: adopt them. */
    renderAll();
    closeGate();
    if (reachable) {
      window.PaisaCloud.save(state)
        .then(() => toast('Your entries are now saved to your account', '☁️'))
        .catch(() => toast('Saved on this device. Account sync will retry.', '📶'));
    } else if (/permission|insufficient|unauthenticated/i.test(String((loadError && loadError.code) || ''))) {
      toast('Signed in, but your account storage is locked. Add the Firestore rules from the README.', '🔒');
    } else {
      toast('Offline — showing entries saved on this device', '📶');
    }
    return;
  }

  /* Brand-new account: ask for a name and a starting point. */
  renderAll();
  closeGate();
  showWelcome();
}

function startSession() {
  if (sessionStarted) return;
  sessionStarted = true;
  void bootAuthGate();
}

async function bootAuthGate() {
  const cloud = window.PaisaCloud;
  if (!cloud) {
    cloudMode = 'blocked';
    gateButtons(false, true);
    openGate('Sign-in could not load. Check your connection, then try again.', true);
    return;
  }

  gateButtons(false, false);
  openGate('Checking your account…');

  let user = null;
  try {
    user = await cloud.ready();
  } catch (err) {
    cloudMode = 'blocked';
    gateButtons(false, true);
    openGate(cloudErrorMessage(err), true, cloudErrorCode(err));
    return;
  }

  if (!user) {
    cloudMode = 'signed-out';
    gateButtons(true, false);
    openGate('Sign in once — after that, your entries follow you to any device.', false);
    return;
  }

  await enterAccount(user);
}

async function handleSignIn() {
  if (!window.PaisaCloud) return;
  gateButtons(false, false);
  googleBtn.disabled = true;
  openGate('Opening Google…');
  try {
    const user = await window.PaisaCloud.signIn();
    if (!user) {
      gateButtons(true, false);
      openGate('Sign-in did not finish. Try again.', true);
      return;
    }
    await enterAccount(user);
  } catch (err) {
    cloudMode = 'signed-out';
    gateButtons(true, false);
    openGate(cloudErrorMessage(err), true, cloudErrorCode(err));
  }
}

if (googleBtn) googleBtn.addEventListener('click', handleSignIn);
if (authRetry) authRetry.addEventListener('click', () => window.location.reload());
window.addEventListener('paisa-cloud-ready', startSession);
if (window.PaisaCloud) startSession();

/* If the cloud module never loads (offline), let startSession offer a retry. */
setTimeout(() => { if (!window.PaisaCloud) { sessionStarted = false; startSession(); } }, 4000);

/* ============================ init ============================ */
function renderAll() {
  renderHome();
  renderStats();
  renderAdd();
  renderBills();
  renderAccounts();
}

let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (ui.tab === 'stats') renderStats();
  }, 160);
});

loadState();
state.viewMonth = state.viewMonth || monthKeyOfDate(new Date());

const now = new Date();
document.getElementById('txDate').value = dstr(now);
document.getElementById('txTime').value = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

renderAll();
switchTab('home');
const launchParams = new URLSearchParams(location.search);
if (launchParams.get('action') === 'add') {
  switchTab('add');
} else if (['bills', 'stats', 'accounts'].includes(launchParams.get('tab'))) {
  switchTab(launchParams.get('tab'));
}

/* first-run setup */
document.getElementById('wFresh').addEventListener('click', () => {
  applySetup('fresh', document.getElementById('wName').value);
});
document.getElementById('wSample').addEventListener('click', () => {
  applySetup('sample', document.getElementById('wName').value);
});
document.getElementById('wCancel').addEventListener('click', hideWelcome);

if (state.onboarded) checkReminder();

/* sign-in gate decides what to show next */

/* ============================ offline / installable ============================ */
let deferredInstallPrompt = null;

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}

function syncInstallUI() {
  const btn = document.getElementById('installBtn');
  if (!btn) return;
  btn.hidden = isStandalone() || !deferredInstallPrompt;
}

function openInstallSheet() {
  const ready = !!deferredInstallPrompt;
  const html = `
    ${ready ? '<button class="primary-btn" id="installNowBtn">Install Paisa</button>' : ''}
    <div class="install-guide">
      <p class="install-guide-title">Android (Chrome)</p>
      <ol class="install-steps">
        <li>Tap the <strong>⋮</strong> menu in Chrome.</li>
        <li>Choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
        <li>Confirm <strong>Install</strong>. Paisa opens full screen from your home screen.</li>
      </ol>
      <p class="install-guide-title">Prefer a standalone APK?</p>
      <p class="sheet-note install-apk-note">Download the Paisa Android app and open the file to sideload it. You may need to allow installs from your browser.</p>
      <a class="ghost-btn install-apk-link" href="./download/paisa.apk" download>⬇️ Download Android APK</a>
    </div>
    <p class="sheet-note">Installing does not copy your data anywhere new — entries still stay in your Google account.</p>`;
  openSheet('Install app', html);
  const nowBtn = document.getElementById('installNowBtn');
  if (nowBtn) nowBtn.addEventListener('click', () => triggerInstall(true));
}

async function triggerInstall(fromSheet) {
  const p = deferredInstallPrompt;
  if (!p) { openInstallSheet(); return; }
  deferredInstallPrompt = null;
  syncInstallUI();
  try {
    p.prompt();
    const choice = await p.userChoice;
    if (choice && choice.outcome === 'accepted') {
      if (fromSheet) closeSheet();
      toast('Installing Paisa…', '📲');
    } else {
      toast('Install dismissed — you can install later in Settings', '📲');
    }
  } catch (e) {
    openInstallSheet();
  }
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  syncInstallUI();
});
window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  syncInstallUI();
  closeSheet();
  toast('Paisa installed. Open it from your home screen.', '🎉');
});
const installBtnEl = document.getElementById('installBtn');
if (installBtnEl) installBtnEl.addEventListener('click', () => triggerInstall(false));
syncInstallUI();

function offerRefresh() {
  toast('A new version of Paisa is ready', '✨', { label: 'Refresh', fn: () => location.reload() });
}

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) offerRefresh();
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) offerRefresh();
        });
      });
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) reg.update().catch(() => {});
      });
    }).catch(() => { /* offline support optional */ });
  });
}


