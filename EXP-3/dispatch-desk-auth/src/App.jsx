import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPlatforms } from './store/platformsSlice';
import { fetchInitialPosts } from './store/postsSlice';
import { restoreSession } from './store/authSlice';
import PlatformPicker from './components/PlatformPicker';
import Composer from './components/Composer';
import PostList from './components/PostList';
import LoginForm from './components/LoginForm';
import SessionBar from './components/SessionBar';

export default function App() {
  const dispatch = useDispatch();
  const platformsStatus = useSelector((state) => state.platforms.status);
  const { user, restoreChecked } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(restoreSession());
    dispatch(fetchPlatforms());
    dispatch(fetchInitialPosts());
  }, [dispatch]);

  // Avoid flashing the login form for the instant it takes to check a
  // stored token on first load.
  if (!restoreChecked) {
    return (
      <div className="wrap">
        <p className="section-label">Checking session…</p>
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  return (
    <div className="wrap">
      <header className="desk-head">
        <h1 className="wordmark">
          DISPATCH <span>DESK</span>
        </h1>
        <div className="manifest-meta">
          REDUX TOOLKIT + JWT EDITION
          <br />
          <b>{platformsStatus === 'loading' ? 'Loading destinations…' : 'Store connected'}</b>
        </div>
      </header>

      <SessionBar />

      <PlatformPicker />

      <div className="desk">
        <Composer />
        <PostList />
      </div>

      <footer className="hint">
        Every dispatch now carries the signed-in user's token — try waiting out the countdown above to
        see an expired session get rejected.
      </footer>
    </div>
  );
}
