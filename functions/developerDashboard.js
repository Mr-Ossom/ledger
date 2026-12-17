const { onCall, HttpsError } = require('firebase-functions/v2/https');

const day = 24 * 60 * 60 * 1000;
const days = 30;
const pageSize = 25;

function createDashboard(auth, now = Date.now) {
  let snapshot;
  let pending;

  async function loadAccounts() {
    if (snapshot && now() - snapshot.fetchedAt < 60_000) return snapshot;
    if (!pending) {
      pending = (async () => {
        const users = [];
        let token;
        do {
          const batch = await auth.listUsers(1000, token);
          for (const user of batch.users) {
            users.push({
              uid: user.uid,
              email: user.email ?? null,
              createdAt: user.metadata.creationTime ?? null,
              lastSignInAt: user.metadata.lastSignInTime ?? null,
              verified: user.emailVerified,
              disabled: user.disabled,
            });
          }
          token = batch.pageToken;
        } while (token);
        users.sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
          || a.uid.localeCompare(b.uid));
        snapshot = { users, fetchedAt: now() };
        return snapshot;
      })().finally(() => { pending = null; });
    }
    return pending;
  }

  return async request => {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in to continue.');
    if (request.auth.token.developerDashboard !== true) {
      throw new HttpsError('permission-denied', 'Developer access is required.');
    }
    const caller = await auth.getUser(request.auth.uid).catch(() => null);
    if (!caller || caller.disabled || caller.customClaims?.developerDashboard !== true) {
      throw new HttpsError('permission-denied', 'Developer access is required.');
    }

    const { search = '', page = 1 } = request.data ?? {};
    if (typeof search !== 'string' || search.length > 254 || !Number.isSafeInteger(page) || page < 1) {
      throw new HttpsError('invalid-argument', 'Invalid account filter.');
    }
    const { users, fetchedAt } = await loadAccounts();
    const today = Math.floor(fetchedAt / day) * day;
    const start = today - (days - 1) * day;
    const daily = Array.from({ length: days }, (_, index) => ({
      date: new Date(start + index * day).toISOString().slice(0, 10),
      count: 0,
    }));
    let verified = 0;
    let disabled = 0;
    for (const user of users) {
      if (user.verified) verified++;
      if (user.disabled) disabled++;
      const index = Math.floor((Date.parse(user.createdAt) - start) / day);
      if (index >= 0 && index < days) daily[index].count++;
    }

    const query = search.trim().toLowerCase();
    const matches = query ? users.filter(user => user.email?.toLowerCase().includes(query)) : users;
    const pages = Math.max(1, Math.ceil(matches.length / pageSize));
    const currentPage = Math.min(page, pages);
    const offset = (currentPage - 1) * pageSize;
    return {
      fetchedAt, daily, page: currentPage, pages, matches: matches.length,
      total: users.length, verified, disabled,
      recent: daily.reduce((count, point) => count + point.count, 0),
      accounts: matches.slice(offset, offset + pageSize).map(({ uid, ...account }) => account),
    };
  };
}

module.exports = { createDashboard, onCall };
