import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPlatforms } from './store/platformsSlice';
import { fetchInitialPosts } from './store/postsSlice';
import PlatformPicker from './components/PlatformPicker';
import Composer from './components/Composer';
import PostList from './components/PostList';

export default function App() {
  const dispatch = useDispatch();
  const platformsStatus = useSelector((state) => state.platforms.status);

  // Kick off both async thunks once, on mount.
  useEffect(() => {
    dispatch(fetchPlatforms());
    dispatch(fetchInitialPosts());
  }, [dispatch]);

  return (
    <div className="wrap">
      <header className="desk-head">
        <h1 className="wordmark">
          DISPATCH <span>DESK</span>
        </h1>
        <div className="manifest-meta">
          REDUX TOOLKIT EDITION
          <br />
          <b>{platformsStatus === 'loading' ? 'Loading destinations…' : 'Store connected'}</b>
        </div>
      </header>

      <PlatformPicker />

      <div className="desk">
        <Composer />
        <PostList />
      </div>

      <footer className="hint">
        Posts and platform rules now live in a normalized Redux store, not component state.
      </footer>
    </div>
  );
}
