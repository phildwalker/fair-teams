import { useEffect, useId, useState } from 'react';
import Button from '../../components/Button.jsx';
import TextField from '../../components/TextField.jsx';
import StatusMessage from '../../components/StatusMessage.jsx';
import Alert from '../../components/Alert.jsx';
import QRCode from '../../components/QRCode.jsx';
import { InfoTip } from '../../components/Tooltip.jsx';
import { GENDER_LABELS } from '../../lib/config.js';

const formatDate = (ms) => new Date(ms).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

export default function SignupPanel({ store, signup, joinBase, onImport }) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [session, setSession] = useState(() => store.loadSession()); // { code, createdAt, expiresAt, closed? }
  const [signups, setSignups] = useState([]);
  const [busy, setBusy] = useState(null); // label of the action in flight
  const [msg, setMsg] = useState(null); // { state, label }
  const [watchError, setWatchError] = useState(null);
  const [baseOverride, setBaseOverride] = useState(() => (joinBase.envUrl ? '' : store.loadJoinLink()));
  const { service, mode } = signup;

  // Keep the waiting list live while a session exists (also drives the badge).
  useEffect(() => {
    if (!service || !session?.code) {
      setSignups([]);
      return undefined;
    }
    setWatchError(null);
    return service.watchSignups(
      session.code,
      (list) => setSignups(list),
      () => setWatchError("Couldn't load sign-ups. Check your connection; the list will refresh when it's back."),
    );
  }, [service, session?.code]);

  const persist = (s) => {
    setSession(s);
    if (s) store.saveSession(s);
    else store.clearSession();
  };

  const run = async (label, fn) => {
    if (busy) return;
    setBusy(label);
    setMsg(null);
    try {
      await fn();
    } catch (e) {
      setMsg({ state: 'error', label: e?.message || 'Something went wrong. Try again.' });
    } finally {
      setBusy(null);
    }
  };

  const start = () =>
    run('Starting sign-up', async () => {
      const s = await service.createSession();
      persist({ code: s.code, createdAt: s.createdAt, expiresAt: s.expiresAt });
      setMsg({ state: 'done', label: `Sign-up is open. Code ${s.code}.` });
    });

  const close = () =>
    run('Closing sign-up', async () => {
      await service.closeSession(session.code);
      persist({ ...session, closed: true });
      setMsg({ state: 'done', label: 'Sign-up is closed. You can still add the players waiting below.' });
    });

  const newCode = () =>
    run('Making a new code', async () => {
      if (!session.closed) await service.closeSession(session.code).catch(() => {});
      const s = await service.createSession();
      persist({ code: s.code, createdAt: s.createdAt, expiresAt: s.expiresAt });
      setMsg({ state: 'done', label: `New code ${s.code}. The old code no longer works.` });
    });

  const importList = (list) =>
    run('Adding players', async () => {
      const { handledIds, message } = onImport(list);
      const results = await Promise.allSettled(handledIds.map((id) => service.removeSignup(session.code, id)));
      const failed = results.filter((r) => r.status === 'rejected').length;
      setMsg(
        failed
          ? { state: 'error', label: `${message} ${failed} couldn't be cleared from the list. Dismiss them later.` }
          : { state: 'done', label: message },
      );
    });

  const dismiss = (s) =>
    run('Dismissing', async () => {
      await service.removeSignup(session.code, s.id);
      setMsg({ state: 'done', label: `Dismissed ${s.name}.` });
    });

  const baseUrl = joinBase.envUrl || baseOverride.trim() || joinBase.originUrl;
  const usableBase = /^https?:\/\//i.test(baseUrl) ? baseUrl : '';
  const joinUrl = session && usableBase ? `${usableBase}?code=${session.code}` : '';
  const isOpen = session && !session.closed;
  const badge = !open && isOpen && signups.length > 0;

  return (
    <section className="section" aria-labelledby="signup-h">
      <h2 id="signup-h">Sign-up</h2>
      <div>
        <Button variant="outlined" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)}>
          {open ? 'Hide sign-up QR' : 'Show sign-up QR'}
          {badge && <span className="badge">{signups.length} new</span>}
        </Button>
      </div>

      {open && (
        <div id={panelId} className="stack-xl signup-panel">
          {mode === 'demo' && (
            <Alert state="info" title="Demo mode">
              Sign-ups stay in this browser and don't reach other phones. Open the join link in another tab to try it.
            </Alert>
          )}
          {mode === 'unavailable' && (
            <StatusMessage
              state="error"
              label="Sign-up isn't set up for this site. Add the Firebase settings to .env.local and rebuild. Everything else still works."
            />
          )}
          {mode === 'firebase' && !service && <StatusMessage state="loading" label="Connecting" />}

          {service && !session && (
            <div className="stack-sm">
              <p className="t-body2">Players scan a QR code on their own phone and sign up. No app needed.</p>
              <div>
                <Button variant="outlined" onClick={start} disabled={!!busy}>
                  Start sign-up
                </Button>
              </div>
            </div>
          )}

          {service && session && isOpen && (
            <div className="stack-md">
              {joinUrl ? (
                <div className="qr-block">
                  <QRCode text={joinUrl} label={`QR code for the sign-up page, code ${session.code}`} />
                  <div className="stack-sm">
                    <span className="t-caption t-muted">Code</span>
                    <p className="t-h4 code" aria-label={`Code ${session.code.split('').join(' ')}`}>
                      {session.code}
                    </p>
                    <p className="t-caption t-muted">Open until {formatDate(session.expiresAt)}</p>
                    <a className="t-body2 join-link" href={joinUrl} target="_blank" rel="noreferrer">
                      {joinUrl}
                    </a>
                  </div>
                </div>
              ) : (
                <StatusMessage
                  state="error"
                  label={`No public address for the join page. Enter it below, or share code ${session.code} and the join page address yourself.`}
                />
              )}
              <div className="row">
                <Button variant="outlined" onClick={newCode} disabled={!!busy}>
                  New code
                </Button>
                <Button variant="outlined" onClick={close} disabled={!!busy}>
                  Close sign-up
                </Button>
              </div>
            </div>
          )}

          {service && session?.closed && (
            <div className="stack-sm">
              <StatusMessage state="warning" label={`Sign-up is closed. Code ${session.code} no longer accepts sign-ups.`} />
              <div className="row">
                <Button variant="outlined" onClick={start} disabled={!!busy}>
                  Start sign-up
                </Button>
              </div>
            </div>
          )}

          {busy && <StatusMessage state="loading" label={busy} />}
          {msg && <StatusMessage state={msg.state} label={msg.label} />}
          {watchError && <StatusMessage state="error" label={watchError} />}

          {service && session && (
            <WaitingList signups={signups} busy={!!busy} onAdd={(s) => importList([s])} onAddAll={() => importList(signups)} onDismiss={dismiss} />
          )}

          {!joinBase.envUrl && (
            <TextField
              label="Join page address"
              value={baseOverride}
              onChange={(e) => {
                setBaseOverride(e.target.value);
                store.saveJoinLink(e.target.value.trim());
              }}
              helper={
                joinBase.originUrl
                  ? `Leave blank to use ${joinBase.originUrl}. Set it if phones reach this site at another address.`
                  : 'The public web address of the join page. Phones open this when they scan.'
              }
              inputMode="url"
              autoComplete="off"
            />
          )}

          <Alert state="info" title="What sign-up stores">
            First name, gender if given, and skill level. Each sign-up is kept for up to 7 days, or until you add or
            dismiss it. Only you can see sign-ups. Anyone with the code can sign up, so dismiss anything you don't
            recognize.
          </Alert>
        </div>
      )}
    </section>
  );
}

function WaitingList({ signups, busy, onAdd, onAddAll, onDismiss }) {
  return (
    <div className="stack-sm">
      <h3 className="t-subtitle2">Waiting to be added ({signups.length})</h3>
      {signups.length === 0 ? (
        <p className="t-body2 t-muted">No one has signed up yet. This list updates by itself.</p>
      ) : (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Gender</th>
                  <th scope="col">
                    <span className="th-tip">
                      Skill
                      <InfoTip label="About self-rated skill" content="Players rate themselves. Review before making teams." />
                    </span>
                  </th>
                  <th scope="col">
                    <span className="visually-hidden">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {signups.map((s) => (
                  <tr key={s.id}>
                    <td className="cell-name">{s.name}</td>
                    <td>
                      <span aria-hidden="true">{s.gender || '–'}</span>
                      <span className="visually-hidden">{GENDER_LABELS[s.gender] ?? GENDER_LABELS['']}</span>
                    </td>
                    <td>{s.rating}</td>
                    <td>
                      <div className="cell-actions">
                        <Button size="small" variant="outlined" onClick={() => onAdd(s)} disabled={busy} aria-label={`Add ${s.name}`}>
                          Add
                        </Button>
                        <Button
                          size="small"
                          variant="destructive"
                          onClick={() => onDismiss(s)}
                          disabled={busy}
                          aria-label={`Dismiss ${s.name}`}
                        >
                          Dismiss
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <Button variant="outlined" onClick={onAddAll} disabled={busy}>
              Add all
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
