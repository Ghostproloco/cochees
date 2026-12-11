'use strict';
const { initializeApp, applicationDefault, getApps } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore } = require('firebase-admin/firestore');
const { randomUUID } = require('node:crypto');
const LEASE_MS = 90000;
function firebaseStore() {
  const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || require('../firebase.web.json').projectId;
  if (!projectId) throw Error('Configura GCLOUD_PROJECT con tu proyecto Firebase.');
  if (!getApps().length) initializeApp({ projectId, ...(process.env.FIRESTORE_EMULATOR_HOST ? {} : { credential: applicationDefault() }) });
  const db = getFirestore(), auth = getAuth();
  const ref = uid => db.collection('players').doc(uid);
  return {
    verify: token => auth.verifyIdToken(token, true),
    async profile(uid) { return (await ref(uid).get()).data()?.profile || null; },
    async create(uid, profile) {
      await db.runTransaction(async tx => {
        const doc = await tx.get(ref(uid));
        if (!doc.exists) tx.create(ref(uid), { profile, createdAt: Date.now(), revision: 0 });
      });
    },
    async acquire(uid) {
      const owner = randomUUID();
      return db.runTransaction(async tx => {
        const doc = await tx.get(ref(uid)), data = doc.data();
        if (!data?.profile) throw Error('Completa tu perfil antes de jugar.');
        if (data.lease?.until > Date.now()) throw Error('Tu cuenta está abierta en otro dispositivo. Ciérrala allí y vuelve a intentar.');
        tx.update(ref(uid), { lease: { owner, until: Date.now() + LEASE_MS } });
        return { owner, profile: data.profile, save: data.save || null, revision: data.revision || 0 };
      });
    },
    async save(uid, owner, save, revision, release = false) {
      await db.runTransaction(async tx => {
        const doc = await tx.get(ref(uid)), data = doc.data();
        // Fencing: an expired/old process cannot overwrite a newer session.
        if (data?.lease?.owner !== owner || data.lease.until < Date.now()) throw Error('La sesión ha caducado. Reconecta para continuar.');
        tx.update(ref(uid), { save, revision, updatedAt: Date.now(), lease: release ? null : { owner, until: Date.now() + LEASE_MS } });
      });
    },
    // Narrow test helper; never exposed through the HTTP API.
    db,
  };
}
module.exports = { firebaseStore };
