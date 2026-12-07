import { useRef, useState } from 'react';
import Button from '../components/Button.jsx';
import ButtonGroup from '../components/ButtonGroup.jsx';
import TextField from '../components/TextField.jsx';
import Alert from '../components/Alert.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
import Card from '../components/Card.jsx';
import { normalizeCode } from '../lib/ids.js';
import { ERRORS } from '../lib/signup/service.js';
import { limits, signup as signupConfig } from '../lib/config.js';
import { GENDER_OPTIONS, SKILL_OPTIONS } from './options.js';
import { navigate } from '../nav.js';

function initialCode() {
  const params = new URLSearchParams(window.location.search);
  return normalizeCode(params.get('code')).slice(0, signupConfig.codeLength);
}

export default function Join({ signup }) {
  const [code, setCode] = useState(initialCode);
  const [name, setName] = useState('');
  const [gender, setGender] = useState('');
  const [rating, setRating] = useState(3);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null); // { field?, message }
  const [done, setDone] = useState(null); // name that was signed up
  const nameRef = useRef(null);

  // Button groups stay enabled while submitting; the request uses the values
  // captured when it started (SPEC 10.4.5).
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!signup.service) {
      setError({ message: 'Sign-up is not set up on this site yet. Ask your coach to add you.' });
      return;
    }
    const payload = { code, name, gender, rating };
    setBusy(true);
    setError(null);
    try {
      await signup.service.submitSignup(payload);
      setDone(payload.name.trim());
      setName('');
    } catch (err) {
      if (err?.code === 'INVALID') {
        const field = /code/i.test(err.message) ? 'code' : /name/i.test(err.message) ? 'name' : 'other';
        setError({ field, message: err.message });
      } else if (err?.code === 'NO_SESSION') {
        setError({ field: 'code', message: ERRORS.NO_SESSION });
      } else {
        setError({ message: ERRORS.NETWORK });
      }
    } finally {
      setBusy(false);
    }
  };

  const again = () => {
    setDone(null);
    setError(null);
    setTimeout(() => nameRef.current?.focus(), 0);
  };

  const goOrganizer = (e) => {
    e.preventDefault();
    navigate('/');
  };

  return (
    <main className="page join">
      <header className="stack-sm">
        <h1 className="t-h5">Join practice</h1>
        <p className="t-body2 t-muted">Sign up so your coach can add you to a team.</p>
      </header>

      <div className="section">
        {done ? (
          <Card className="stack-md">
            <StatusMessage state="done" label={`You're signed up, ${done}.`} />
            <p className="t-body2">Your coach will see your name and add you to the roster.</p>
            <div>
              <Button variant="outlined" onClick={again}>
                Sign up someone else
              </Button>
            </div>
          </Card>
        ) : (
          <Card as="form" className="stack-xl" onSubmit={submit} noValidate>
            {signup.mode === 'unavailable' && (
              <StatusMessage state="error" label="Sign-up is not set up on this site yet. Ask your coach to add you." />
            )}
            <TextField
              label="Code from your coach"
              value={code}
              onChange={(e) => setCode(normalizeCode(e.target.value).slice(0, signupConfig.codeLength))}
              uppercase
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              inputMode="text"
              error={error?.field === 'code' ? error.message : undefined}
            />
            <TextField
              ref={nameRef}
              id="join-name"
              label="Player's first name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={limits.nameMax}
              autoComplete="given-name"
              helper="Parents can sign up their child. First names only."
              error={error?.field === 'name' ? error.message : undefined}
            />
            <ButtonGroup label="Gender (optional)" options={GENDER_OPTIONS} value={gender} onChange={setGender} compact />
            <div className="stack-sm">
              <ButtonGroup label="Skill level" options={SKILL_OPTIONS} value={rating} onChange={setRating} />
              <p className="t-caption t-muted">1 is just starting, 5 is very experienced. A best guess is fine.</p>
            </div>
            <Alert state="info" title="Only your coach sees this">
              We keep the first name, gender if you choose one, and skill level for up to 7 days, or until your coach adds
              or dismisses it. Other players can't see sign-ups.
            </Alert>
            {error && (error.field === 'other' || !error.field) && <StatusMessage state="error" label={error.message} />}
            <div className="row">
              <Button variant="contained" size="large" type="submit" aria-busy={busy}>
                Sign me up
              </Button>
              {busy && <StatusMessage state="loading" label="Signing up" />}
            </div>
          </Card>
        )}
      </div>

      <footer className="section row-md t-body2">
        <a href="/" onClick={goOrganizer}>
          I'm the organizer
        </a>
        <a href="/privacy.html">Privacy</a>
      </footer>
    </main>
  );
}
