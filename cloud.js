/* ============================================================================
   paisa. cloud — Google sign-in and per-user storage.
   Firebase config is public by design (it identifies the project, not you).
   Your entries live at users/{uid} and are readable only by that account.
   ============================================================================ */
'use strict';

const SDK = 'https://www.gstatic.com/firebasejs/10.12.2';

const firebaseConfig = {
  apiKey: 'AIzaSyALJWoB2UZbq2nKagYgg5IblQEBH1BD660',
  authDomain: 'paisa-37.firebaseapp.com',
  projectId: 'paisa-37',
  storageBucket: 'paisa-37.firebasestorage.app',
  messagingSenderId: '810099765134',
  appId: '1:810099765134:web:b0addfcb2b32131813bedf',
};

const mapUser = (u) => (u ? {
  uid: u.uid,
  name: u.displayName || '',
  email: u.email || '',
  photo: u.photoURL || '',
} : null);

let current = null;
let ctx = null;
let firstUser;
const settleAuth = (() => {
  let resolve;
  const promise = new Promise((res) => { resolve = res; });
  return { promise, resolve };
})();

const authCallbacks = new Set();

/* Load the SDK lazily so the app shell still opens instantly. */
const initPromise = (async () => {
  const [appMod, authMod, dbMod] = await Promise.all([
    import(SDK + '/firebase-app.js'),
    import(SDK + '/firebase-auth.js'),
    import(SDK + '/firebase-firestore.js'),
  ]);

  const app = appMod.initializeApp(firebaseConfig);
  const auth = authMod.getAuth(app);
  const db = dbMod.getFirestore(app);
  ctx = { auth, db, authMod, dbMod };

  authMod.onAuthStateChanged(auth, (u) => {
    current = mapUser(u);
    if (!firstUser) firstUser = current;
    settleAuth.resolve(current);
    authCallbacks.forEach((cb) => {
      try { cb(current); } catch (e) { /* listener errors must not break auth */ }
    });
  });

  return ctx;
})();

async function requireCtx() {
  await initPromise;
  return ctx;
}

const api = {
  /* First auth result after a cold start (null when signed out). */
  ready: async () => {
    await initPromise;
    await settleAuth.promise;
    return current;
  },
  current: () => current,
  onAuth: (cb) => { authCallbacks.add(cb); return () => authCallbacks.delete(cb); },

  signIn: async () => {
    const { auth, authMod } = await requireCtx();
    const provider = new authMod.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await authMod.signInWithPopup(auth, provider);
    current = mapUser(cred.user);
    return current;
  },

  signOut: async () => {
    const { auth, authMod } = await requireCtx();
    await authMod.signOut(auth);
    current = null;
  },

  /* Returns the stored document, or null when this account has no data yet. */
  load: async () => {
    const { db, dbMod } = await requireCtx();
    if (!current) return null;
    const snap = await dbMod.getDoc(dbMod.doc(db, 'users', current.uid));
    return snap.exists() ? snap.data() : null;
  },

  save: async (payload) => {
    const { db, dbMod } = await requireCtx();
    if (!current) return false;
    await dbMod.setDoc(dbMod.doc(db, 'users', current.uid), {
      app: 'paisa',
      version: 1,
      payload,
      updatedAt: dbMod.serverTimestamp(),
    });
    return true;
  },
};

window.PaisaCloud = api;
window.dispatchEvent(new Event('paisa-cloud-ready'));
