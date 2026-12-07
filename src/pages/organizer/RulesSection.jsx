import { useState } from 'react';
import Button from '../../components/Button.jsx';
import TextField from '../../components/TextField.jsx';
import { RadioGroup } from '../../components/Radio.jsx';
import StatusMessage from '../../components/StatusMessage.jsx';
import { conflictWith } from '../../lib/teams.js';

const TYPE_OPTIONS = [
  { value: 'apart', label: 'Apart from' },
  { value: 'together', label: 'Together with' },
];

export default function RulesSection({ players, rules, nextId, onAdd, onRemove }) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [type, setType] = useState('apart');
  const [msg, setMsg] = useState(null);
  const nameOf = (id) => players.find((p) => p.id === id)?.name ?? '?';
  const sorted = [...players].sort((x, y) => x.name.localeCompare(y.name));

  const add = () => {
    const ia = Number(a);
    const ib = Number(b);
    if (!ia || !ib) return setMsg({ state: 'error', label: 'Choose two players.' });
    if (ia === ib) return setMsg({ state: 'error', label: 'Choose two different players.' });
    if (rules.some((r) => (r.a === ia && r.b === ib) || (r.a === ib && r.b === ia))) {
      return setMsg({ state: 'error', label: `${nameOf(ia)} and ${nameOf(ib)} already have a rule. Remove it first to change it.` });
    }
    const rule = { id: nextId, a: ia, b: ib, type };
    const conflict = conflictWith(rules, rule, players);
    if (conflict) return setMsg({ state: 'error', label: conflict });
    onAdd(rule);
    setMsg({
      state: 'done',
      label: `${nameOf(ia)} will be ${type === 'apart' ? 'kept apart from' : 'kept together with'} ${nameOf(ib)}.`,
    });
    setA('');
    setB('');
  };

  const playerOptions = (
    <>
      <option value="">Choose a player</option>
      {sorted.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
    </>
  );

  return (
    <section className="section" aria-labelledby="rules-h">
      <h2 id="rules-h">Keep apart or together</h2>
      <div className="stack-xl">
        <TextField as="select" label="Player" value={a} onChange={(e) => setA(e.target.value)}>
          {playerOptions}
        </TextField>
        <RadioGroup legend="Rule" options={TYPE_OPTIONS} value={type} onChange={setType} />
        <TextField as="select" label="Other player" value={b} onChange={(e) => setB(e.target.value)}>
          {playerOptions}
        </TextField>
        <div className="stack-sm">
          <div>
            <Button variant="outlined" onClick={add}>
              Add rule
            </Button>
          </div>
          {msg && <StatusMessage state={msg.state} label={msg.label} />}
        </div>
      </div>
      {rules.length > 0 && (
        <ul className="list" aria-label="Rules">
          {rules.map((r) => (
            <li key={r.id} className="list__row">
              <span className="grow">
                <strong>{nameOf(r.a)}</strong> {r.type === 'apart' ? 'apart from' : 'together with'} <strong>{nameOf(r.b)}</strong>
              </span>
              <Button
                size="small"
                variant="destructive"
                onClick={() => onRemove(r.id)}
                aria-label={`Remove rule ${nameOf(r.a)} ${r.type === 'apart' ? 'apart from' : 'together with'} ${nameOf(r.b)}`}
              >
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
