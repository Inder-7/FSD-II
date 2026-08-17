import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectAllPlatforms, selectDraft } from '../store/selectors';
import { toggleDraftPlatform } from '../store/postsSlice';

export default function PlatformPicker() {
  const dispatch = useDispatch();
  const platforms = useSelector(selectAllPlatforms);
  const draft = useSelector(selectDraft);
  const status = useSelector((state) => state.platforms.status);

  if (status === 'loading' || platforms.length === 0) {
    return <p className="section-label">Loading destinations…</p>;
  }

  return (
    <>
      <p className="section-label">Select destinations</p>
      <div className="tag-row">
        {platforms.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`tag-btn ${draft.platformIds.includes(p.id) ? 'active' : ''}`}
            onClick={() => dispatch(toggleDraftPlatform(p.id))}
          >
            {p.name}
            <span className="tag-limit">{p.limit.toLocaleString()} char limit</span>
          </button>
        ))}
      </div>
    </>
  );
}
