// Real sign-up service on Firebase (App, Auth, Firestore only).
// Organizers sign in anonymously and own the sessions they create.
// Joiners are not signed in and only ever create a sign-up document.
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  collection,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { makeCode } from '../ids.js';
import { signupError, validateSignup, sortSignups, ttlMs } from './service.js';

// Rules require expiresAt <= request.time + 7 days. Client clocks can run ahead
// of the server, so stamp a little under 7 days.
const CLOCK_MARGIN_MS = 60 * 60 * 1000;
const SUBMIT_TIMEOUT_MS = 15000;

const toMs = (v) => (v && typeof v.toMillis === 'function' ? v.toMillis() : Number(v) || 0);

function withTimeout(promise, ms) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(signupError('NETWORK')), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

export function createFirebaseSignupService(config, { clock = () => Date.now(), random = Math.random } = {}) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app);

  let authPromise = null;
  const ensureAuth = async () => {
    if (auth.currentUser) return auth.currentUser;
    if (!authPromise) {
      authPromise = (async () => {
        await auth.authStateReady();
        if (auth.currentUser) return auth.currentUser;
        const cred = await signInAnonymously(auth);
        return cred.user;
      })().catch((e) => {
        authPromise = null;
        throw e;
      });
    }
    return authPromise;
  };

  return {
    kind: 'firebase',

    async createSession() {
      const user = await ensureAuth();
      for (let attempt = 0; attempt < 5; attempt++) {
        const code = makeCode(random);
        const now = clock();
        const expiresAt = now + ttlMs - CLOCK_MARGIN_MS;
        try {
          await setDoc(doc(db, 'sessions', code), {
            ownerUid: user.uid,
            createdAt: serverTimestamp(),
            expiresAt: Timestamp.fromMillis(expiresAt),
            open: true,
          });
          return { code, createdAt: now, expiresAt };
        } catch (e) {
          // Someone else's session already uses this code: rules deny it.
          if (e?.code === 'permission-denied') continue;
          throw signupError('NETWORK', "Couldn't start sign-up. Check your connection and try again.");
        }
      }
      throw signupError('NETWORK', "Couldn't find a free sign-up code after 5 tries. Try again.");
    },

    async closeSession(code) {
      await ensureAuth();
      await updateDoc(doc(db, 'sessions', code), { open: false });
    },

    watchSignups(code, onChange, onError) {
      let unsub = () => {};
      let cancelled = false;
      ensureAuth()
        .then(() => {
          if (cancelled) return;
          const q = query(collection(db, 'sessions', code, 'signups'), orderBy('createdAt'));
          unsub = onSnapshot(
            q,
            (snap) => {
              const now = clock();
              const list = snap.docs
                .map((d) => {
                  const x = d.data();
                  return {
                    id: d.id,
                    name: String(x.name ?? ''),
                    gender: x.gender ?? '',
                    rating: x.rating,
                    createdAt: toMs(x.createdAt),
                    expiresAt: toMs(x.expiresAt),
                  };
                })
                .filter((x) => !x.expiresAt || x.expiresAt > now);
              onChange(sortSignups(list));
            },
            (err) => onError?.(err),
          );
        })
        .catch((err) => onError?.(err));
      return () => {
        cancelled = true;
        unsub();
      };
    },

    async removeSignup(code, id) {
      await ensureAuth();
      await deleteDoc(doc(db, 'sessions', code, 'signups', id));
    },

    async submitSignup(input) {
      const clean = validateSignup(input);
      try {
        await withTimeout(
          addDoc(collection(db, 'sessions', clean.code, 'signups'), {
            name: clean.name,
            gender: clean.gender,
            rating: clean.rating,
            createdAt: serverTimestamp(),
            expiresAt: Timestamp.fromMillis(clock() + ttlMs - CLOCK_MARGIN_MS),
          }),
          SUBMIT_TIMEOUT_MS,
        );
      } catch (e) {
        if (e?.code === 'permission-denied') throw signupError('NO_SESSION');
        if (e?.code === 'NETWORK') throw e;
        throw signupError('NETWORK');
      }
    },
  };
}
