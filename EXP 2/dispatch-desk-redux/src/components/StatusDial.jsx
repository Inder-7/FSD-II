import React from 'react';

const STATUS_META = {
  clear: { stamp: 'CLEARED', cls: 'stamp-clear', dial: '#5D7C64' },
  warn: { stamp: 'TRIM SUGGESTED', cls: 'stamp-warn', dial: '#B9862B' },
  hold: { stamp: 'ON HOLD', cls: 'stamp-hold', dial: '#AC3B2A' },
  over: { stamp: 'OVERWEIGHT', cls: 'stamp-over', dial: '#AC3B2A' },
};

export default function StatusDial({ platform, result }) {
  const meta = STATUS_META[result.status];
  return (
    <div className="status-card">
      <div className="dial" style={{ '--pct': result.pct, '--dial-color': meta.dial }}>
        <div className="dial-label">
          {result.len}
          <br />/{platform.limit}
        </div>
      </div>
      <div className="status-body">
        <div className="status-body-top">
          <span className="status-name">{platform.name}</span>
          <span className={`status-stamp ${meta.cls}`}>{meta.stamp}</span>
        </div>
        <div className="status-msg">
          {result.issues.length ? result.issues.join(' ') : 'Reads clean. Ready to send.'}
        </div>
      </div>
    </div>
  );
}
