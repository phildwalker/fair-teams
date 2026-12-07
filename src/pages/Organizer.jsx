import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Button from '../components/Button.jsx';
import ButtonGroup from '../components/ButtonGroup.jsx';
import TextField from '../components/TextField.jsx';
import Checkbox from '../components/Checkbox.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
import Alert from '../components/Alert.jsx';
import { InfoTip } from '../components/Tooltip.jsx';
import { buildTeams } from '../lib/teams.js';
import { computeChecks } from '../lib/checks.js';
import { addPlayers, parseNames, importSignups, importMessage } from '../lib/roster.js';
import { limits, autosaveMs } from '../lib/config.js';
import { demoRoster } from '../lib/demo-roster.js';
import { navigate } from '../nav.js';
import { GENDER_OPTIONS, SKILL_OPTIONS } from './options.js';
import SignupPanel from './organizer/SignupPanel.jsx';
import RosterTable from './organizer/RosterTable.jsx';
import RulesSection from './organizer/RulesSection.jsx';
import SavedRosters from './organizer/SavedRosters.jsx';
import TeamsView from './organizer/TeamsView.jsx';

const partitionKey = (teams) =>
  teams
    .map((t) => t.map((p) => p.id).sort((a, b) => a - b).join(','))
    .sort()
    .join('|');

export default function Organizer({ store, signup, joinBase }) {
  const initial = useMemo(() => store.loadDraft(), [store]);
  const [players, setPlayers] = useState(initial.players);
  const [rules, setRules] = useState(initial.rules);
  const [perTeam, setPerTeam] = useState(initial.perTeam);
  const [balanceGender, setBalanceGender] = useState(initial.balanceGender);
  const [nextId, setNextId] = useState(initial.nextId);
  const [storageError, setStorageError] = useState(false);
  const [result, setResult] = useState(null);
  const [headerMsg, setHeaderMsg] = useState(null);
  const teamsRef = useRef(null);

  // ---- autosave (500 ms after the last change) ----
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return undefined;
    }
    const t = setTimeout(() => {
      const ok = store.saveDraft({ players, rules, perTeam, balanceGender, nextId });
      if (!ok) setStorageError(true); // shown once; stays until reload
    }, autosaveMs);
    return () => clearTimeout(t);
  }, [store, players, rules, perTeam, balanceGender, nextId]);

  const signature = useMemo(
    () => JSON.stringify([players, rules, perTeam, balanceGender]),
    [players, rules, perTeam, balanceGender],
  );
  const checks = useMemo(
    () => computeChecks({ players, rules, perTeam, balanceGender }),
    [players, rules, perTeam, balanceGender],
  );

  // ---- roster mutations ----
  const replaceRoster = useCallback((next) => {
    setPlayers(next.players);
    setRules(next.rules ?? []);
    if (next.perTeam !== undefined) setPerTeam(next.perTeam);
    if (next.balanceGender !== undefined) setBalanceGender(next.balanceGender);
    setNextId(next.nextId);
    setResult(null);
  }, []);

  const loadDemo = () => {
    replaceRoster({ ...demoRoster(), perTeam: 5 });
    setHeaderMsg('Loaded the demo roster. These 14 players are made up.');
  };

  const updatePlayer = (id, patch) => setPlayers((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)));

  const removePlayer = (id) => {
    setPlayers((ps) => ps.filter((p) => p.id !== id));
    setRules((rs) => rs.filter((r) => r.a !== id && r.b !== id));
  };

  const clearRoster = () => {
    replaceRoster({ players: [], rules: [], nextId });
    store.clearDraft();
    setHeaderMsg(null);
  };

  const markAllReviewed = () =>
    setPlayers((ps) =>
      ps.map((p) => {
        if (!p.selfRated) return p;
        const { selfRated: _drop, ...rest } = p;
        return rest;
      }),
    );

  const importFromSignups = (list) => {
    const res = importSignups(players, nextId, list);
    setPlayers(res.players);
    setNextId(res.nextId);
    return { handledIds: res.handledIds, message: importMessage(res.added, res.skipped) };
  };

  // ---- make teams ----
  const makeTeams = () => {
    if (checks.blocking.length) return;
    let res = buildTeams(players, perTeam, rules, balanceGender);
    if (result && res) {
      // Reshuffle: prefer a split that differs from the one on screen.
      const prev = partitionKey(result.teams);
      for (let i = 0; i < 8 && partitionKey(res.teams) === prev; i++) {
        res = buildTeams(players, perTeam, rules, balanceGender);
      }
    }
    setResult(res ? { ...res, signature } : null);
    requestAnimationFrame(() => {
      teamsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      teamsRef.current?.focus({ preventScroll: true });
    });
  };

  const goJoin = (e) => {
    e.preventDefault();
    navigate('/join');
  };

  const blockingReason = checks.blocking[0]?.message;

  return (
    <>
      <main className="page organizer">
        <header className="stack-sm">
          <h1 className="t-h5">Fair teams</h1>
          <p className="t-body2 t-muted">
            Add players with a skill rating, then make teams that are balanced by average skill.
          </p>
          <p className="t-body2">
            <a href="/join" onClick={goJoin}>
              Signing up for practice? Enter your code
            </a>
          </p>
          {storageError && (
            <StatusMessage
              state="error"
              label="Changes aren't being saved on this device. Private browsing or full storage can cause this."
            />
          )}
          {players.length === 0 && (
            <div className="empty stack-sm">
              <p className="t-subtitle2">No players yet</p>
              <p className="t-body2 t-muted">Add names below, or try the app with made-up players.</p>
              <div>
                <Button variant="outlined" onClick={loadDemo}>
                  Load demo roster
                </Button>
              </div>
            </div>
          )}
          {headerMsg && <StatusMessage state="done" label={headerMsg} />}
        </header>

        <TeamSettings
          perTeam={perTeam}
          setPerTeam={setPerTeam}
          balanceGender={balanceGender}
          setBalanceGender={setBalanceGender}
        />

        <AddPlayers
          players={players}
          nextId={nextId}
          onAdd={(res) => {
            setPlayers(res.players);
            setNextId(res.nextId);
          }}
        />

        <SignupPanel store={store} signup={signup} joinBase={joinBase} onImport={importFromSignups} />

        {players.length > 0 && (
          <RosterTable
            players={players}
            onUpdate={updatePlayer}
            onRemove={removePlayer}
            onMarkAllReviewed={markAllReviewed}
            onClear={clearRoster}
          />
        )}

        {players.length >= 2 && (
          <RulesSection
            players={players}
            rules={rules}
            nextId={nextId}
            onAdd={(rule) => {
              setRules((rs) => [...rs, rule]);
              setNextId((n) => n + 1);
            }}
            onRemove={(id) => setRules((rs) => rs.filter((r) => r.id !== id))}
          />
        )}

        <SavedRosters
          store={store}
          draft={{ players, rules, perTeam, balanceGender, nextId }}
          onLoad={(r) => replaceRoster(r)}
        />

        {result && (
          <TeamsView ref={teamsRef} result={result} stale={result.signature !== signature} players={players} />
        )}

        {checks.warnings.length > 0 && (
          <section className="section" aria-labelledby="checks-h">
            <h2 id="checks-h">Before you make teams</h2>
            <div className="stack-sm">
              {checks.warnings.map((w) => (
                <Alert key={w.code} state="warning" title={w.message}>
                  {w.fix}
                </Alert>
              ))}
            </div>
          </section>
        )}
      </main>

      <div className="sticky-bar">
        <div className="sticky-bar__inner">
          <Button
            variant="contained"
            size="large"
            onClick={makeTeams}
            disabled={checks.blocking.length > 0}
            aria-describedby={blockingReason ? 'blocking-reason' : undefined}
          >
            {result ? 'Reshuffle teams' : 'Make teams'}
          </Button>
          {blockingReason && (
            <span id="blocking-reason" className="t-body2">
              {blockingReason}
            </span>
          )}
        </div>
      </div>
    </>
  );
}

function TeamSettings({ perTeam, setPerTeam, balanceGender, setBalanceGender }) {
  const set = (n) => setPerTeam(Math.min(limits.perTeamMax, Math.max(limits.perTeamMin, n)));
  return (
    <section className="section" aria-labelledby="settings-h">
      <h2 id="settings-h">Team settings</h2>
      <div className="stack-xl">
        <div className="stack-sm">
          <span className="t-caption t-muted" id="per-team-label">
            Players per team
          </span>
          <div className="stepper" role="group" aria-labelledby="per-team-label">
            <Button
              variant="outlined"
              aria-label="Fewer players per team"
              onClick={() => set(perTeam - 1)}
              disabled={perTeam <= limits.perTeamMin}
            >
              −
            </Button>
            <output className="stepper__value t-h6" aria-live="polite" aria-labelledby="per-team-label">
              {perTeam}
            </output>
            <Button
              variant="outlined"
              aria-label="More players per team"
              onClick={() => set(perTeam + 1)}
              disabled={perTeam >= limits.perTeamMax}
            >
              +
            </Button>
          </div>
        </div>
        <div className="row">
          <Checkbox label="Balance gender ratio" checked={balanceGender} onChange={setBalanceGender} />
          <InfoTip
            label="About gender balance"
            content="Spreads each gender evenly across teams. This takes priority over skill balance. Players with no gender set are left out of the count."
          />
        </div>
      </div>
    </section>
  );
}

function AddPlayers({ players, nextId, onAdd }) {
  const [text, setText] = useState('');
  const [rating, setRating] = useState(3);
  const [gender, setGender] = useState('');
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  const add = () => {
    const names = parseNames(text);
    if (!names.length) {
      setError('Enter at least one name.');
      setMsg(null);
      return;
    }
    if (players.length >= limits.players) {
      setError(`The roster is full at ${limits.players} players. Remove someone first.`);
      return;
    }
    const res = addPlayers(players, nextId, names, rating, gender);
    onAdd(res);
    setText('');
    setError(null);
    const base = `Added ${res.added} ${res.added === 1 ? 'player' : 'players'}.`;
    setMsg(res.overLimit ? `${base} ${res.overLimit} not added: the roster is full at ${limits.players}.` : base);
  };

  return (
    <section className="section" aria-labelledby="add-h">
      <h2 id="add-h">Add players</h2>
      <div className="stack-xl">
        <TextField
          as="textarea"
          rows={2}
          label="Names"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) add();
          }}
          helper="Separate several names with commas or new lines. They share the skill and gender below."
          error={error}
          autoComplete="off"
        />
        <ButtonGroup label="Skill" options={SKILL_OPTIONS} value={rating} onChange={setRating} />
        <ButtonGroup label="Gender" options={GENDER_OPTIONS} value={gender} onChange={setGender} compact />
        <div className="row-md">
          <Button variant="outlined" onClick={add}>
            Add
          </Button>
          {msg && <StatusMessage state="done" label={msg} />}
        </div>
      </div>
    </section>
  );
}
