import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectAllPosts } from '../store/selectors';
import { deletePost } from '../store/postsSlice';

export default function PostList() {
  const dispatch = useDispatch();
  const posts = useSelector(selectAllPosts);
  const platformsById = useSelector((state) => state.platforms.byId);

  return (
    <div className="panel">
      <p className="status-title">Sent dispatches</p>
      {posts.length === 0 ? (
        <p className="no-dest">
          Nothing sent yet — published posts land here, pulled straight from the store.
        </p>
      ) : (
        posts.map((post) => (
          <div className="post-card" key={post.id}>
            <div className="post-card-top">
              <span className="status-stamp stamp-clear">SENT</span>
              <button type="button" className="delete-btn" onClick={() => dispatch(deletePost(post.id))}>
                Remove
              </button>
            </div>
            <p className="post-text">{post.text}</p>
            <div className="post-meta">
              {post.platformIds.map((id) => platformsById[id]?.name).filter(Boolean).join(' · ')}
              {post.authoredBy && ` · sent by ${post.authoredBy}`}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
