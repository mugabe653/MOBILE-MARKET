const admin = require('firebase-admin');

if (!admin.apps.length) {
  const svc = process.env.FIREBASE_SERVICE_ACCOUNT || null;
  if (svc) {
    try {
      const cred = JSON.parse(svc);
      admin.initializeApp({ credential: admin.credential.cert(cred) });
    } catch (e) {
      console.error('Invalid FIREBASE_SERVICE_ACCOUNT JSON', e);
    }
  } else {
    console.warn('FIREBASE_SERVICE_ACCOUNT not set');
  }
}

const db = admin.firestore ? admin.firestore() : null;
module.exports = { admin, db };
