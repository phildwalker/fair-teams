import { Fragment, useEffect, useState } from 'react';
import Button from '../../components/Button.jsx';
import ButtonGroup from '../../components/ButtonGroup.jsx';
import TextField from '../../components/TextField.jsx';
import Tooltip from '../../components/Tooltip.jsx';
import { GENDER_LABELS, limits } from '../../lib/config.js';
import { GENDER_OPTIONS, SKILL_OPTIONS } from '../options.js';

export default function RosterTable({ players, onUpdate, onRemove, onMarkAllReviewed, onClear }) {
  const [editing, setEditing] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const anySelfRated = players.some((p) => p.selfRated);

  useEffect(() => {
    if (!confirmClear) return undefined;
    const t = setTimeout(() => setConfirmClear(false), 5000);
    return () => clearTimeout(t);
  }, [confirmClear]);

  const clear = () => {
    if (confirmClear) {
      setConfirmClear(false);
      setEditing(null);
      onClear();
    } else setConfirmClear(true);
  };

  return (
    <section className="section" aria-labelledby="roster-h">
      <h2 id="roster-h">Roster ({players.length})</h2>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Gender</th>
              <th scope="col">Skill</th>
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {players.map((p) => (
              <Fragment key={p.id}>
                <tr>
                  <td className="cell-name">
                    <span>{p.name}</span>
                    {p.selfRated && (
                      <Tooltip content="This player rated their own skill. Change the rating, or mark all reviewed, to clear this.">
                        <button type="button" className="tt__text-trigger self-rated">
                          self-rated
                        </button>
                      </Tooltip>
                    )}
                  </td>
                  <td>
                    <span aria-hidden="true">{p.gender || '–'}</span>
                    <span className="visually-hidden">{GENDER_LABELS[p.gender]}</span>
                  </td>
                  <td>{p.rating}</td>
                  <td>
                    <div className="cell-actions">
                      <Button
                        size="small"
                        variant="outlined"
                        aria-expanded={editing === p.id}
                        aria-label={`Edit ${p.name}`}
                        onClick={() => setEditing(editing === p.id ? null : p.id)}
                      >
                        {editing === p.id ? 'Done' : 'Edit'}
                      </Button>
                      <Button size="small" variant="destructive" aria-label={`Remove ${p.name}`} onClick={() => onRemove(p.id)}>
                        Remove
                      </Button>
                    </div>
                  </td>
                </tr>
                {editing === p.id && (
                  <tr className="editor-row">
                    <td colSpan={4}>
                      <PlayerEditor player={p} onUpdate={onUpdate} />
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <div className="row">
        {anySelfRated && (
          <Button variant="outlined" onClick={onMarkAllReviewed}>
            Mark all reviewed
          </Button>
        )}
        <Button variant="destructive" onClick={clear} aria-live="polite">
          {confirmClear ? 'Confirm clear' : 'Clear roster'}
        </Button>
      </div>
    </section>
  );
}

function PlayerEditor({ player, onUpdate }) {
  const [name, setName] = useState(player.name);
  const commitName = () => {
    const clean = name.trim().slice(0, limits.nameMax);
    if (clean && clean !== player.name) onUpdate(player.id, { name: clean });
    else setName(player.name);
  };
  return (
    <div className="stack-md editor">
      <TextField
        label="Name"
        value={name}
        maxLength={limits.nameMax}
        onChange={(e) => setName(e.target.value)}
        onBlur={commitName}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commitName();
        }}
      />
      <ButtonGroup
        label={`Skill for ${player.name}`}
        options={SKILL_OPTIONS}
        value={player.rating}
        onChange={(rating) => onUpdate(player.id, { rating, selfRated: undefined })}
      />
      <ButtonGroup
        label={`Gender for ${player.name}`}
        options={GENDER_OPTIONS}
        value={player.gender}
        onChange={(gender) => onUpdate(player.id, { gender })}
        compact
      />
    </div>
  );
}
