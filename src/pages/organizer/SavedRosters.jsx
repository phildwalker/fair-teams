import { useState } from 'react';
import Button from '../../components/Button.jsx';
import TextField from '../../components/TextField.jsx';
import StatusMessage from '../../components/StatusMessage.jsx';

const when = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function SavedRosters({ store, draft, onLoad }) {
  const [name, setName] = useState('');
  const [list, setList] = useState(() => store.listRosters());
  const [msg, setMsg] = useState(null);

  const save = () => {
    if (!draft.players.length) return setMsg({ state: 'error', label: 'Add players before saving a roster.' });
    const res = store.saveRoster(name, draft);
    if (!res.ok) return setMsg({ state: 'error', label: res.error });
    setList(store.listRosters());
    setMsg({
      state: 'done',
      label: res.replaced ? `Replaced the saved roster "${name.trim()}".` : `Saved "${name.trim()}" on this device.`,
    });
    setName('');
  };

  const load = (r) => {
    const loaded = store.loadRoster(r.key);
    if (!loaded) return setMsg({ state: 'error', label: `Couldn't load "${r.name}". It may have been deleted in another tab.` });
    onLoad(loaded);
    setMsg({ state: 'done', label: `Loaded "${r.name}" with ${loaded.players.length} players.` });
  };

  const remove = (r) => {
    if (!store.deleteRoster(r.key)) return setMsg({ state: 'error', label: `Couldn't delete "${r.name}".` });
    setList(store.listRosters());
    setMsg({ state: 'done', label: `Deleted "${r.name}".` });
  };

  return (
    <section className="section" aria-labelledby="saved-h">
      <h2 id="saved-h">Saved rosters</h2>
      <p className="t-body2 t-muted">Saved rosters stay on this device only. Loading one replaces the roster above.</p>
      <div className="stack-sm">
        <TextField
          label="Roster name"
          value={name}
          maxLength={60}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save();
          }}
        />
        <div>
          <Button variant="outlined" onClick={save}>
            Save
          </Button>
        </div>
      </div>
      {msg && <StatusMessage state={msg.state} label={msg.label} />}
      {list.length > 0 && (
        <ul className="list" aria-label="Saved rosters">
          {list.map((r) => (
            <li key={r.key} className="list__row">
              <span className="grow stack-xs">
                <span className="t-body1">{r.name}</span>
                <span className="t-caption t-muted">
                  {r.players.length} players · saved {when(r.savedAt)}
                </span>
              </span>
              <span className="cell-actions">
                <Button size="small" variant="outlined" onClick={() => load(r)} aria-label={`Load ${r.name}`}>
                  Load
                </Button>
                <Button size="small" variant="destructive" onClick={() => remove(r)} aria-label={`Delete roster ${r.name}`}>
                  Delete roster
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
