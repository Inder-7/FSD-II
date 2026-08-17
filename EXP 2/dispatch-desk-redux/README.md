# Dispatch Desk — Redux Toolkit Edition

A centralized state management layer for the multi-platform post composer,
built with Redux Toolkit. Posts and platform rules live in a normalized
Redux store instead of component state, and publishing is modeled as a
real async flow (pending → fulfilled/rejected) against a mock API.

## Setup

```bash
npm install
npm run dev       # start the dev server (Vite)
npm run build      # production build
npm run preview    # preview the production build
```

Requires Node.js 18+.

## Project structure

```
src/
  api/
    mockApi.js          simulated backend: fetchPlatforms, fetchInitialPosts, publishPost
  store/
    store.js             configureStore, combines the two slices
    platformsSlice.js    normalized { byId, allIds } for platform rules, loaded via a thunk
    postsSlice.js        normalized { byId, allIds } for posts + the live draft, CRUD reducers,
                          publishDraft async thunk
    selectors.js          selectors (some memoized with createSelector) + the pure
                          per-platform validation function
  components/
    PlatformPicker.jsx   destination toggle buttons, dispatches toggleDraftPlatform
    Composer.jsx          the compose form, dispatches setDraftText/setDraftMedia/publishDraft
    StatusDial.jsx        one platform's live validation readout
    PostList.jsx           reads the normalized post list + platform names, dispatches deletePost
  App.jsx                 dispatches the two initial fetch thunks on mount, lays out the page
  main.jsx                 wraps <App /> in the Redux <Provider>
  styles.css
```

## State shape

```js
{
  platforms: {
    byId: { x: {...}, ig: {...}, ... },
    allIds: ['x', 'ig', 'li', 'fb', 'mo'],
    status: 'idle' | 'loading' | 'succeeded' | 'failed',
    error: null,
  },
  posts: {
    draft: { text: '', platformIds: [], hasMedia: false, mediaCount: 0 },
    byId: { 'post-1': {...}, ... },
    allIds: ['post-1', ...],
    fetchStatus: 'idle' | 'loading' | 'succeeded' | 'failed',
    publishStatus: 'idle' | 'loading' | 'succeeded' | 'failed',
    publishError: null,
  },
}
```

Both collections use the normalized `byId` / `allIds` pattern instead of
plain arrays, so lookups by id are O(1) and updating one entity doesn't
require scanning or copying the whole list.

## Async flow

`fetchPlatforms`, `fetchInitialPosts`, and `publishDraft` are all
`createAsyncThunk`s. Each one's `pending` / `fulfilled` / `rejected`
actions are handled in `extraReducers`, so the UI can show loading and
error states instead of just the final result. `publishPost` in the mock
API has a small random failure chance specifically so the rejected path
is easy to see without editing code.

## Notes for extending this

- To add a platform, add one entry to `PLATFORM_CATALOG` in
  `src/api/mockApi.js` — no component changes needed.
- To persist posts across reloads, swap the mock API functions for real
  `fetch` calls; the thunks and reducers don't need to change shape.
- `selectors.js` is a good place to add `createSelector`-memoized
  derived data (e.g. posts filtered by platform, or per-platform send
  counts) as the app grows.
