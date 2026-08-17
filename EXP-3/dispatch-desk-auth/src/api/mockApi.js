// Mock API layer. Stands in for a real backend so the Redux async thunks
// have something asynchronous to talk to (fake network delay, occasional
// simulated failure).

import { verifyToken } from '../auth/jwt';
import { DEMO_JWT_SECRET } from './authApi';

const PLATFORM_CATALOG = [
  { id: 'x', name: 'X (Twitter)', limit: 280, mediaMax: 4, requiresMedia: false },
  { id: 'ig', name: 'Instagram', limit: 2200, mediaMax: 10, requiresMedia: true },
  {
    id: 'li',
    name: 'LinkedIn',
    limit: 3000,
    mediaMax: 9,
    requiresMedia: false,
    softMin: 40,
    softMinTip: 'Posts over 40 characters tend to travel further here.',
  },
  {
    id: 'fb',
    name: 'Facebook',
    limit: 63206,
    mediaMax: 10,
    requiresMedia: false,
    softMax: 500,
    softMaxTip: 'Under 500 characters usually reads better in the feed.',
  },
  { id: 'mo', name: 'Mastodon', limit: 500, mediaMax: 4, requiresMedia: false },
];

let nextId = 1;
const seedPosts = [];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function fetchPlatforms() {
  await wait(450);
  return PLATFORM_CATALOG;
}

export async function fetchInitialPosts() {
  await wait(450);
  return seedPosts;
}

// `token` stands in for the Authorization: Bearer <token> header a real
// client would attach to this request. The "server" here verifies it
// exactly like getSession() does in authApi.js — no shared session
// store, just the token itself.
export async function publishPost(draft, token) {
  await wait(900);

  const auth = await verifyToken(token, DEMO_JWT_SECRET);
  if (!auth.valid) {
    throw new Error(`Unauthorized: ${auth.reason} Please log in again.`);
  }

  if (draft.text.trim().length === 0) {
    throw new Error('Cannot publish an empty dispatch.');
  }

  // Simulate an occasional server-side hiccup so the UI has a real
  // rejected-thunk path to handle, not just the happy path.
  if (Math.random() < 0.08) {
    throw new Error('The line dropped mid-transmission. Try sending again.');
  }

  return {
    id: `post-${nextId++}`,
    text: draft.text,
    platformIds: draft.platformIds,
    hasMedia: draft.hasMedia,
    mediaCount: draft.mediaCount,
    status: 'sent',
    authoredBy: auth.payload.name,
    createdAt: new Date().toISOString(),
  };
}
