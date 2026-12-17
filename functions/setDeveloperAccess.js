const { initializeApp, applicationDefault } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

async function main() {
  const [projectId, action, email] = process.argv.slice(2);
  if (!projectId || !['grant', 'revoke'].includes(action) || !email?.includes('@')) {
    throw new Error('Usage: node setDeveloperAccess.js PROJECT_ID grant|revoke ACCOUNT_EMAIL');
  }
  const app = initializeApp({ credential: applicationDefault(), projectId });
  const auth = getAuth(app);
  const user = await auth.getUserByEmail(email);
  const claims = { ...user.customClaims };
  if (action === 'grant') {
    claims.developerDashboard = true;
  } else {
    delete claims.developerDashboard;
  }
  await auth.setCustomUserClaims(user.uid, claims);
  console.log(action === 'grant' ? 'Developer access granted.' : 'Developer access revoked.');
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
