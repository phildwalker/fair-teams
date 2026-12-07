import { forwardRef } from 'react';
import Card from '../../components/Card.jsx';
import Alert from '../../components/Alert.jsx';
import StatusMessage from '../../components/StatusMessage.jsx';
import { teamAccents } from '../../tokens.js';
import { teamStats, ratingGap } from '../../lib/teams.js';
import { listJoin } from '../../lib/checks.js';

const GENDER_WORDS = { F: ['girl or woman', 'girls or women'], M: ['boy or man', 'boys or men'], O: ['other', 'other'] };

function genderSummary(genders) {
  const parts = ['F', 'M', 'O'].filter((g) => genders[g] > 0);
  if (!parts.length) return null;
  return {
    visual: parts.map((g) => `${genders[g]} ${g}`).join(' · '),
    spoken: listJoin(parts.map((g) => `${genders[g]} ${GENDER_WORDS[g][genders[g] === 1 ? 0 : 1]}`)),
  };
}

const TeamsView = forwardRef(function TeamsView({ result, stale, players }, ref) {
  const { teams, broken } = result;
  const gap = ratingGap(teams);
  const sizes = teams.map((t) => t.length);
  const uneven = Math.max(...sizes) !== Math.min(...sizes);
  const nameOf = (id) => players.find((p) => p.id === id)?.name ?? teams.flat().find((p) => p.id === id)?.name ?? '?';

  return (
    <section className="section" aria-labelledby="teams-h">
      <h2 id="teams-h" ref={ref} tabIndex={-1}>
        Teams
      </h2>
      <div className="stack-xs">
        <p className="t-body1">Gap between highest and lowest team average: {gap.toFixed(2)}</p>
        {uneven && (
          <p className="t-body2 t-muted">
            Teams have {listJoin([...sizes].sort((a, b) => b - a).map(String))} players, so sizes differ by one.
          </p>
        )}
      </div>
      {stale && (
        <StatusMessage state="warning" label="The roster or settings changed after these teams were made. Tap Reshuffle teams to update." />
      )}
      {broken.length > 0 && (
        <Alert state="error" title={`${broken.length} ${broken.length === 1 ? "rule couldn't" : "rules couldn't"} be kept`} live>
          <ul>
            {broken.map((r) => (
              <li key={r.id}>
                {nameOf(r.a)} and {nameOf(r.b)} {r.type === 'apart' ? 'are on the same team' : 'are on different teams'}.
              </li>
            ))}
          </ul>
          Remove a rule or raise players per team, then reshuffle.
        </Alert>
      )}
      <div className="teams-grid">
        {teams.map((team, i) => {
          const s = teamStats(team);
          const g = genderSummary(s.genders);
          const sortedTeam = [...team].sort((a, b) => b.rating - a.rating || a.name.localeCompare(b.name));
          return (
            <Card key={i} as="article" className="team-card" style={{ borderTopColor: teamAccents[i % teamAccents.length] }} aria-labelledby={`team-${i}-h`}>
              <h3 className="t-h6" id={`team-${i}-h`}>
                Team {i + 1}
              </h3>
              <p className="t-body2">
                {s.size} players · avg {s.avg.toFixed(2)}
              </p>
              {g && (
                <p className="t-body2 t-muted">
                  <span aria-hidden="true">{g.visual}</span>
                  <span className="visually-hidden">{g.spoken}</span>
                </p>
              )}
              <ol className="team-list">
                {sortedTeam.map((p) => (
                  <li key={p.id}>
                    <span className="grow">{p.name}</span>
                    <span className="team-rating" aria-label={`skill ${p.rating}`}>
                      {p.rating}
                    </span>
                  </li>
                ))}
              </ol>
            </Card>
          );
        })}
      </div>
    </section>
  );
});

export default TeamsView;
