import { useState } from 'react';
import Button from '../components/Button.jsx';
import ButtonGroup from '../components/ButtonGroup.jsx';
import TextField from '../components/TextField.jsx';
import Checkbox from '../components/Checkbox.jsx';
import Radio, { RadioGroup } from '../components/Radio.jsx';
import Alert from '../components/Alert.jsx';
import StatusMessage from '../components/StatusMessage.jsx';
import Tooltip, { InfoTip } from '../components/Tooltip.jsx';
import Card from '../components/Card.jsx';
import QRCode from '../components/QRCode.jsx';
import { GENDER_OPTIONS, SKILL_OPTIONS } from './options.js';

// Development-only page (/gallery): every component in every state.
export default function Gallery() {
  const [skill, setSkill] = useState(3);
  const [gender, setGender] = useState('');
  const [check, setCheck] = useState(true);
  const [radio, setRadio] = useState('apart');
  const [text, setText] = useState('Ada');
  const [sel, setSel] = useState('');

  return (
    <main className="page gallery">
      <h1 className="t-h5">Component gallery</h1>
      <p className="t-body2 t-muted">Development builds only. Synthetic content.</p>

      <h2 className="t-h6">Typography</h2>
      <div className="stack-xs">
        <p className="t-h4">h4 Fair teams</p>
        <p className="t-h5">h5 Fair teams</p>
        <p className="t-h6">h6 Team 1</p>
        <p className="t-subtitle1">subtitle1</p>
        <p className="t-subtitle2">subtitle2</p>
        <p className="t-body1">body1 The quick brown fox.</p>
        <p className="t-body2">body2 The quick brown fox.</p>
        <p className="t-caption">caption The quick brown fox.</p>
        <p className="t-overline">overline</p>
        <a href="#top">A link</a>
      </div>

      <h2 className="t-h6">Buttons</h2>
      {['small', 'medium', 'large'].map((size) => (
        <div key={size} className="demo-row" style={{ marginBottom: 16 }}>
          <Button variant="contained" size={size}>Contained</Button>
          <Button variant="outlined" size={size}>Outlined</Button>
          <Button variant="text" size={size}>Text</Button>
          <Button variant="destructive" size={size}>Destructive</Button>
          <Button variant="contained" size={size} disabled>Disabled</Button>
          <Button variant="outlined" size={size} disabled>Disabled</Button>
        </div>
      ))}

      <h2 className="t-h6">Button groups</h2>
      <div className="stack-xl">
        <ButtonGroup label="Skill" options={SKILL_OPTIONS} value={skill} onChange={setSkill} />
        <ButtonGroup label="Gender" options={GENDER_OPTIONS} value={gender} onChange={setGender} compact />
        <ButtonGroup options={[{ value: 'only', label: 'Only' }]} value="only" onChange={() => {}} />
      </div>

      <h2 className="t-h6">Text fields</h2>
      <div className="stack-xl">
        <TextField label="Resting" value="" onChange={() => {}} />
        <TextField label="Filled" value={text} onChange={(e) => setText(e.target.value)} helper="Assistive text" />
        <TextField label="Error" value="x" onChange={() => {}} error="Enter at least two characters." />
        <TextField label="Disabled" value="" onChange={() => {}} disabled />
        <TextField label="Disabled filled" value="Ben" onChange={() => {}} disabled />
        <TextField label="Code" value="ABCDE" onChange={() => {}} uppercase />
        <TextField as="select" label="Select" value={sel} onChange={(e) => setSel(e.target.value)}>
          <option value="">Choose a player</option>
          <option value="1">Ada</option>
          <option value="2">Ben</option>
        </TextField>
      </div>

      <h2 className="t-h6">Checkbox and radio</h2>
      <div className="stack-md">
        <Checkbox label="Selected" checked={check} onChange={setCheck} />
        <Checkbox label="Unselected" checked={false} onChange={() => {}} />
        <Checkbox label="Disabled selected" checked disabled />
        <Checkbox label="Disabled" checked={false} disabled />
        <RadioGroup
          legend="Rule"
          options={[
            { value: 'apart', label: 'Apart from' },
            { value: 'together', label: 'Together with' },
          ]}
          value={radio}
          onChange={setRadio}
        />
        <div className="demo-row">
          <Radio label="Disabled selected" checked disabled name="d1" value="a" />
          <Radio label="Disabled" checked={false} disabled name="d2" value="b" />
        </div>
      </div>

      <h2 className="t-h6">Status messages</h2>
      <div className="stack-sm">
        <StatusMessage state="loading" label="Saving roster" />
        <StatusMessage state="warning" label="3 players rated themselves." />
        <StatusMessage state="error" label="Couldn't save. Storage is full." live={false} />
        <StatusMessage state="done" label="Saved on this device." />
        <StatusMessage state="info" label="Info fallback for narrow alerts" caption="Explainer as a caption line." />
      </div>

      <h2 className="t-h6">Alerts (wide)</h2>
      <div className="stack-sm">
        <Alert state="error" title="1 rule couldn't be kept">Ada and Ben are on the same team.</Alert>
        <Alert state="warning" title="Teams will have 5, 5, and 4 players.">Change players per team for even teams.</Alert>
        <Alert state="info" title="Demo mode" action={<Button size="small">Learn more</Button>}>
          Sign-ups stay in this browser.
        </Alert>
        <Alert state="success" title="Teams made" />
      </div>
      <h2 className="t-h6">Alerts in a 360px container (Status Message fallback)</h2>
      <div className="narrow stack-sm">
        <Alert state="error" title="1 rule couldn't be kept">Ada and Ben are on the same team.</Alert>
        <Alert state="warning" title="Teams will have 5, 5, and 4 players.">Change players per team.</Alert>
        <Alert state="info" title="Demo mode">Sign-ups stay in this browser.</Alert>
      </div>

      <h2 className="t-h6">Tooltips</h2>
      <div className="demo-row">
        <InfoTip label="Top tooltip" content="Preferred top, flips if needed." />
        <InfoTip label="Bullets tooltip" content="With bullets:" bullets={['First point', 'Second point']} position="bottom" />
        <Tooltip content="On a button trigger" position="right">
          <Button variant="outlined">Hover or focus</Button>
        </Tooltip>
      </div>

      <h2 className="t-h6">Card and QR</h2>
      <Card className="stack-md">
        <p className="t-body1">Card content</p>
        <QRCode text="https://example.invalid/join?code=ABCDE" label="Sample QR code" />
        <QRCode text={'x'.repeat(2000)} label="Too long" />
      </Card>
    </main>
  );
}
