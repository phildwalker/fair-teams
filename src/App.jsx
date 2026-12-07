import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import Organizer from './pages/Organizer.jsx';
import Join from './pages/Join.jsx';
import { createStore, memoryStorage } from './lib/storage.js';
import { createFakeSignupService } from './lib/signup/fake.js';
import StatusMessage from './components/StatusMessage.jsx';
export { navigate } from './nav.js';

const Gallery = import.meta.env.DEV ? lazy(() => import('./pages/Gallery.jsx')) : null;

const env = import.meta.env;
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};
const hasFirebase = Object.values(firebaseConfig).every((v) => typeof v === 'string' && v.trim());

function browserStorage() {
  try {
    const s = window.localStorage;
    const probe = 'ft:v1:probe';
    s.setItem(probe, '1');
    s.removeItem(probe);
    return s;
  } catch {
    return memoryStorage();
  }
}

// Picks the sign-up service: Firebase when configured; the in-browser fake in
// development (demo mode); none in a production build without config.
function useSignupService(storage) {
  const [state, setState] = useState(() => {
    if (hasFirebase) return { mode: 'firebase', service: null };
    if (env.DEV) {
      const service = createFakeSignupService({
        storage,
        subscribe: (cb) =>
          window.addEventListener('storage', (e) => {
            if (e.key === 'ft:v1:demoSignup') cb();
          }),
      });
      return { mode: 'demo', service };
    }
    return { mode: 'unavailable', service: null };
  });

  useEffect(() => {
    if (state.mode !== 'firebase' || state.service) return;
    let cancelled = false;
    import('./lib/signup/firebase.js')
      .then(({ createFirebaseSignupService }) => {
        if (!cancelled) setState({ mode: 'firebase', service: createFirebaseSignupService(firebaseConfig) });
      })
      .catch(() => {
        if (!cancelled) setState({ mode: 'unavailable', service: null });
      });
    return () => {
      cancelled = true;
    };
  }, [state]);

  return state;
}

// Join page base URLs (SPEC Section 6). The env value wins; otherwise the
// organizer may set one (saved as ft:v1:joinLink); otherwise this origin + /join
// when it is http(s). A wrapped app's own origin can't be opened by a phone.
function joinBases() {
  const envUrl = (env.VITE_PUBLIC_JOIN_URL ?? '').trim();
  const origin = window.location.origin;
  const originUrl = origin.startsWith('http') ? `${origin}/join` : '';
  return { envUrl, originUrl };
}

function currentPath() {
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

export default function App() {
  const storage = useMemo(browserStorage, []);
  const store = useMemo(() => createStore(storage), [storage]);
  const signup = useSignupService(storage);
  const [path, setPath] = useState(currentPath);

  useEffect(() => {
    const onPop = () => setPath(currentPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    document.title = path === '/join' ? 'Join practice · Fair Teams' : 'Fair Teams';
  }, [path]);

  if (path === '/join') return <Join signup={signup} />;
  if (path === '/gallery' && Gallery) {
    return (
      <Suspense fallback={<StatusMessage state="loading" label="Loading gallery" />}>
        <Gallery />
      </Suspense>
    );
  }
  return <Organizer store={store} signup={signup} joinBase={joinBases()} />;
}
