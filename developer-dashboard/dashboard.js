import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.18.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, setPersistence, browserSessionPersistence } from 'https://www.gstatic.com/firebasejs/12.18.0/firebase-auth.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/12.18.0/firebase-functions.js';

const get = id => document.getElementById(id);
const form = get('login-form');
const number = new Intl.NumberFormat('en-GH');
const date = new Intl.DateTimeFormat('en-GH', { dateStyle: 'medium', timeZone: 'UTC' });
const timestamp = new Intl.DateTimeFormat('en-GH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' });
let requestId = 0;
let currentPage = 1;
let currentSearch = '';

function cell(tag, value, className) {
  const el = document.createElement(tag);
  el.textContent = value;
  if (className) el.className = className;
  return el;
}

function displayDate(value) {
  const time = Date.parse(value);
  return Number.isFinite(time) ? date.format(time) : '—';
}

function render(result) {
  currentPage = result.page;
  const cards = [
    ['Total accounts', result.total], ['Signups in 30 days', result.recent],
    ['Verified emails', result.verified], ['Disabled accounts', result.disabled],
  ].map(([label, value]) => {
    const card = cell('div', '', 'metric');
    card.append(cell('span', label), cell('strong', number.format(value)));
    return card;
  });
  get('metrics').replaceChildren(...cards);
  const max = Math.max(1, ...result.daily.map(point => point.count));
  const bars = result.daily.map(point => {
    const bar = cell('span', '');
    bar.style.setProperty('--height', (point.count / max * 100) + '%');
    bar.toggleAttribute('data-zero', point.count === 0);
    bar.setAttribute('role', 'listitem');
    bar.title = displayDate(point.date) + ' · ' + number.format(point.count) + ' signups';
    bar.setAttribute('aria-label', bar.title);
    return bar;
  });
  get('chart').replaceChildren(...bars);
  get('date-range').textContent = displayDate(result.daily[0].date) + ' – ' + displayDate(result.daily.at(-1).date) + ' UTC';
  const rows = result.accounts.map(account => {
    const row = document.createElement('tr');
    row.append(
      cell('td', account.email || 'No email'),
      cell('td', displayDate(account.createdAt)),
      cell('td', displayDate(account.lastSignInAt)),
      cell('td', account.verified ? 'Verified' : 'Unverified'),
      cell('td', account.disabled ? 'Disabled' : 'Enabled'),
    );
    return row;
  });
  if (!rows.length) {
    const row = document.createElement('tr');
    const empty = cell('td', 'No matching accounts.');
    empty.colSpan = 5;
    row.append(empty);
    rows.push(row);
  }
  get('accounts').replaceChildren(...rows);
  get('previous').disabled = result.page <= 1;
  get('next').disabled = result.page >= result.pages;
  get('pages').textContent = 'Page ' + result.page + ' of ' + result.pages;
  get('result-count').textContent = number.format(result.matches) + ' matching accounts';
  get('updated').textContent = 'Data as of ' + timestamp.format(result.fetchedAt) + ' UTC';
}

function hideAccounts() {
  get('dashboard').hidden = true;
  get('accounts').replaceChildren();
  get('metrics').replaceChildren();
  get('chart').replaceChildren();
}

async function initialize() {
  const configResponse = await fetch('/__/firebase/init.json');
  if (!configResponse.ok) throw new Error('Missing dashboard configuration');
  const app = initializeApp(await configResponse.json());
  const auth = getAuth(app);
  const dashboard = httpsCallable(getFunctions(app, 'us-central1'), 'developerDashboard');
  await setPersistence(auth, browserSessionPersistence);

  async function load(page = currentPage) {
    const id = ++requestId;
    const user = auth.currentUser;
    if (!user) return;
    get('status').textContent = 'Loading account data…';
    try {
      const result = await dashboard({ search: currentSearch, page });
      if (id !== requestId || user !== auth.currentUser) return;
      render(result.data);
      get('dashboard').hidden = false;
      get('status').textContent = '';
    } catch (error) {
      if (id !== requestId) return;
      hideAccounts();
      get('status').textContent = error.code === 'functions/permission-denied'
        ? 'This account has no developer dashboard access.'
        : 'Account data is unavailable. Sign out and try again.';
    }
  }

  onAuthStateChanged(auth, user => {
    requestId++;
    hideAccounts();
    get('status').textContent = '';
    get('login').hidden = Boolean(user);
    get('sign-out').hidden = !user;
    currentPage = 1;
    currentSearch = '';
    get('search').value = '';
    if (user) load();
  });

  form.onsubmit = async event => {
    event.preventDefault();
    form.querySelector('button').disabled = true;
    get('status').textContent = 'Signing in…';
    const { email, password } = form.elements;
    try {
      await signInWithEmailAndPassword(auth, email.value.trim(), password.value);
      form.reset();
    } catch {
      get('status').textContent = 'Unable to sign in. Check your email and password.';
    } finally {
      password.value = '';
      form.querySelector('button').disabled = false;
    }
  };
  get('sign-out').onclick = () => signOut(auth).catch(() => {
    get('status').textContent = 'Unable to sign out. Try again.';
  });
  get('search-form').onsubmit = event => {
    event.preventDefault();
    currentSearch = get('search').value.trim();
    load(1);
  };
  get('previous').onclick = () => load(currentPage - 1);
  get('next').onclick = () => load(currentPage + 1);
  get('refresh').onclick = () => load();
}

form.querySelector('button').disabled = true;
initialize().then(() => {
  form.querySelector('button').disabled = false;
}).catch(() => {
  get('status').textContent = 'Developer sign-in is temporarily unavailable.';
});
