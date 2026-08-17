import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../store/authSlice';

export default function LoginForm() {
  const dispatch = useDispatch();
  const status = useSelector((state) => state.auth.status);
  const error = useSelector((state) => state.auth.error);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [touched, setTouched] = useState(false);

  const usernameMissing = touched && username.trim().length === 0;
  const passwordMissing = touched && password.trim().length === 0;
  const canSubmit = username.trim().length > 0 && password.trim().length > 0 && status !== 'loading';

  function handleSubmit(e) {
    e.preventDefault();
    setTouched(true);
    if (!canSubmit) return;
    dispatch(login({ username, password, remember }));
  }

  return (
    <div className="login-wrap">
      <div className="panel login-panel">
        <h1 className="wordmark login-word">
          DISPATCH <span>DESK</span>
        </h1>
        <p className="section-label">Sign in to continue</p>

        <form onSubmit={handleSubmit} noValidate>
          <label className="field-label" htmlFor="username">
            Username
          </label>
          <input
            id="username"
            className={`text-input ${usernameMissing ? 'invalid' : ''}`}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            placeholder="newsroom"
          />
          {usernameMissing && <p className="field-error">Enter a username.</p>}

          <label className="field-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            className={`text-input ${passwordMissing ? 'invalid' : ''}`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            placeholder="••••••••"
          />
          {passwordMissing && <p className="field-error">Enter a password.</p>}

          <label className="remember-row">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
            Keep me signed in on this browser
          </label>

          {status === 'failed' && error && <p className="field-error banner-error">{error}</p>}

          <button className="send-btn login-btn" type="submit" disabled={!canSubmit}>
            {status === 'loading' ? 'Checking credentials…' : 'Sign in'}
          </button>
        </form>

        <div className="demo-creds">
          <p className="section-label">Demo credentials</p>
          <p className="demo-line">
            <b>newsroom</b> / dispatch123 <span className="demo-role">— editor</span>
          </p>
          <p className="demo-line">
            <b>intern</b> / firstweek <span className="demo-role">— contributor</span>
          </p>
        </div>
      </div>
    </div>
  );
}
