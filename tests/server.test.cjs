const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadModule } = require('./loadModule.cjs');

class HttpsError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}
const { createDashboard } = loadModule('functions/developerDashboard.js', {
  'firebase-functions/v2/https': { HttpsError },
});

const now = Date.parse('2026-12-16T09:30:00Z');
const request = { auth: { uid: 'developer', token: { developerDashboard: true } } };

test('only active developers can list accounts, including with a stale token', async () => {
  let claim = true;
  let disabled = false;
  let reads = 0;
  const auth = {
    getUser: async () => ({ disabled, customClaims: { developerDashboard: claim } }),
    listUsers: async () => { reads++; return { users: [] }; },
  };
  const dashboard = createDashboard(auth, () => now);
  await assert.rejects(dashboard({}), { code: 'unauthenticated' });
  await assert.rejects(dashboard({ auth: { uid: 'shop-owner', token: {} } }), { code: 'permission-denied' });
  disabled = true;
  await assert.rejects(dashboard(request), { code: 'permission-denied' });
  disabled = false;
  claim = false;
  await assert.rejects(dashboard(request), { code: 'permission-denied' });
  assert.equal(reads, 0);
  claim = true;
  assert.equal((await dashboard(request)).total, 0);
  assert.equal(reads, 1);
});

test('dashboard aggregates Auth pages and returns a bounded, searchable account list', async () => {
  const users = Array.from({ length: 27 }, (_, index) => ({
    uid: 'user-' + index,
    email: 'member' + index + '@example.test',
    emailVerified: index % 2 === 0,
    disabled: index === 0,
    metadata: {
      creationTime: index < 2 ? '2026-12-16T08:00:00Z' : '2026-11-01T08:00:00Z',
      lastSignInTime: '2026-12-16T09:00:00Z',
    },
  }));
  const pageTokens = [];
  const auth = {
    getUser: async () => ({ customClaims: { developerDashboard: true } }),
    listUsers: async (_, token) => {
      pageTokens.push(token);
      return token ? { users: users.slice(25) } : { users: users.slice(0, 25), pageToken: 'next' };
    },
  };
  const dashboard = createDashboard(auth, () => now);
  await assert.rejects(dashboard({ ...request, data: { page: 0 } }), { code: 'invalid-argument' });
  const first = await dashboard(request);
  assert.equal(first.total, 27);
  assert.equal(first.recent, 2);
  assert.deepEqual(first.daily.at(-1), { date: '2026-12-16', count: 2 });
  assert.equal(first.verified, 14);
  assert.equal(first.disabled, 1);
  assert.equal(first.accounts.length, 25);
  assert.deepEqual(Object.keys(first.accounts[0]), ['email', 'createdAt', 'lastSignInAt', 'verified', 'disabled']);
  assert.equal((await dashboard({ ...request, data: { page: 2 } })).accounts.length, 2);
  assert.equal((await dashboard({ ...request, data: { search: 'MEMBER26' } })).matches, 1);
  assert.deepEqual(pageTokens, [undefined, 'next']);
});
