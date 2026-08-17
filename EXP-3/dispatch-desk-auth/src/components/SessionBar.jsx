import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logout, sessionExpired } from '../store/authSlice';
import { decodeToken } from '../auth/jwt';

function formatRemaining(seconds) {
  if (seconds <= 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function SessionBar() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const token = useSelector((state) => state.auth.token);
  const [remaining, setRemaining] = useState(null);
  const [inspecting, setInspecting] = useState(false);

  // Client-side countdown to the token's exp claim. This is what makes
  // the session stateless: nothing is asked of a server here, the token
  // itself says when it stops being valid.
  useEffect(() => {
    if (!user?.exp) return undefined;

    const tick = () => {
      const secondsLeft = user.exp - Math.floor(Date.now() / 1000);
      setRemaining(secondsLeft);
      if (secondsLeft <= 0) {
        dispatch(sessionExpired());
      }
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [user, dispatch]);

  if (!user) return null;

  const decoded = decodeToken(token);
  const lowTime = remaining !== null && remaining <= 30;

  return (
    <div className="session-bar">
      <div className="session-info">
        <span className="session-name">{user.name}</span>
        <span className="session-role">{user.role}</span>
        <span className={`session-timer ${lowTime ? 'low' : ''}`}>
          session expires in {formatRemaining(remaining ?? 0)}
        </span>
      </div>
      <div className="session-actions">
        <button type="button" className="link-btn" onClick={() => setInspecting((v) => !v)}>
          {inspecting ? 'Hide token' : 'Inspect token'}
        </button>
        <button type="button" className="link-btn" onClick={() => dispatch(logout())}>
          Log out
        </button>
      </div>

      {inspecting && decoded && (
        <div className="token-inspector">
          <p className="inspector-note">
            Header and payload are base64url only — readable by anyone, no secret required. Only the
            signature (not shown expanded here) proves the server actually issued this token.
          </p>
          <div className="inspector-cols">
            <div>
              <p className="inspector-label">Header</p>
              <pre>{JSON.stringify(decoded.header, null, 2)}</pre>
            </div>
            <div>
              <p className="inspector-label">Payload</p>
              <pre>{JSON.stringify(decoded.payload, null, 2)}</pre>
            </div>
          </div>
          <p className="inspector-label">Raw token</p>
          <pre className="raw-token">{token}</pre>
        </div>
      )}
    </div>
  );
}
