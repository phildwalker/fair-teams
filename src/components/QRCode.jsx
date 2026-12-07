import { useMemo } from 'react';
import { makeQR } from '../lib/qr.js';
import StatusMessage from './StatusMessage.jsx';

// Renders a QR code as one SVG: white background, 4-module quiet zone, black
// modules as a single path. Deliberately black on white (not design tokens):
// scanners need maximum contrast.
const QUIET = 4;
const DARK = 'black';
const LIGHT = 'white';

export default function QRCode({ text, label = 'QR code' }) {
  const result = useMemo(() => {
    try {
      const m = makeQR(text);
      let d = '';
      m.forEach((row, r) =>
        row.forEach((dark, c) => {
          if (dark) d += `M${c + QUIET} ${r + QUIET}h1v1h-1z`;
        }),
      );
      return { size: m.length + QUIET * 2, d };
    } catch (e) {
      return { error: e.message };
    }
  }, [text]);

  if (result.error) {
    return <StatusMessage state="error" label={`Couldn't draw the QR code: ${result.error}. Share the code instead.`} />;
  }
  return (
    <svg
      className="qr"
      viewBox={`0 0 ${result.size} ${result.size}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect width={result.size} height={result.size} fill={LIGHT} />
      <path d={result.d} fill={DARK} />
    </svg>
  );
}
