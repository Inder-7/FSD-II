# Dispatch Desk — Redux Toolkit + JWT Edition

A centralized state management layer for the multi-platform post composer,
built with Redux Toolkit, now sitting behind a JWT-based login. Posts and
platform rules live in a normalized Redux store instead of component
state, and publishing is modeled as a real async flow (pending →
fulfilled/rejected) against a mock API that also checks a bearer token
before accepting a post.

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
  auth/
    jwt.js               dependency-free HS256 JWT: createToken, decodeToken, verifyToken
    tokenStorage.js       reads/writes the token to localStorage or sessionStorage
  api/
    authApi.js            mock backend: login() issues a token, getSession() verifies one
    mockApi.js            simulated backend: fetchPlatforms, fetchInitialPosts, publishPost
                          (publishPost now verifies the bearer token before accepting a post)
  store/
    store.js               configureStore, combines the three slices
    authSlice.js            token + decoded user claims, login/restoreSession thunks, logout
    platformsSlice.js      normalized { byId, allIds } for platform rules, loaded via a thunk
    postsSlice.js          normalized { byId, allIds } for posts + the live draft, CRUD reducers,
                          publishDraft async thunk (reads the token out of auth state)
    selectors.js            selectors (some memoized with createSelector) + the pure
                          per-platform validation function
  components/
    LoginForm.jsx          username/password form with client-side validation + remember-me
    SessionBar.jsx           signed-in user, live token-expiry countdown, logout, token inspector
    PlatformPicker.jsx     destination toggle buttons, dispatches toggleDraftPlatform
    Composer.jsx            the compose form, dispatches setDraftText/setDraftMedia/publishDraft
    StatusDial.jsx          one platform's live validation readout
    PostList.jsx             reads the normalized post list + platform names, dispatches deletePost
  App.jsx                   restores any stored session on load, then gates the composer on it
  main.jsx                   wraps <App /> in the Redux <Provider>
  styles.css
```

## Demo credentials

The mock user list lives in `src/api/authApi.js`. The login screen also
shows these:

| Username   | Password    | Role        |
|------------|-------------|-------------|
| `newsroom` | `dispatch123` | editor      |
| `intern`   | `firstweek`   | contributor |

## JWT flow, concretely

1. **Login** — `LoginForm` dispatches `login({ username, password, remember })`.
   `authApi.login` checks credentials against the static list and calls
   `createToken()` to build a real three-part JWT (header, payload,
   HMAC-SHA256 signature) with `sub`, `name`, `role`, `iat`, and a 5-minute
   `exp` claim.
2. **Storage** — the token is saved via `tokenStorage.js`, to
   `localStorage` if "keep me signed in" was checked, otherwise
   `sessionStorage`.
3. **Attached to requests** — `postsSlice.publishDraft` reads the token
   out of `state.auth.token` and passes it to `mockApi.publishPost(draft,
   token)`, which calls `verifyToken()` before doing anything else —
   standing in for a server checking an `Authorization: Bearer <token>`
   header.
4. **Session restore** — on every app load, `restoreSession` reads
   whatever token is in storage and verifies it before trusting it. An
   expired or tampered token is discarded and the user sees the login
   screen again — no server-side session to consult either way.
5. **Expiry** — `SessionBar` counts down to the token's `exp` claim
   client-side and dispatches `sessionExpired()` the moment it passes,
   demonstrating that the token — not a server session — is what a
   stateless architecture relies on to decide "is this session still
   good?"
6. **Inspect token** — the "Inspect token" toggle in `SessionBar` decodes
   (not verifies) the current token and shows the header/payload JSON
   plus the raw string, to make the point that a JWT's contents are
   readable by anyone; only the signature check proves authenticity.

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

## Important: this is a teaching model, not production auth

`src/auth/jwt.js` signs and verifies tokens entirely in the browser with
a secret (`DEMO_JWT_SECRET`) that ships in the client bundle. That makes
the whole flow runnable with zero backend, which is the point for this
lab — but it also means anyone can read the secret and mint their own
"valid" tokens. A real implementation would move three things server-side:

- **Issuing tokens** — `POST /login` on a real server, checking
  credentials against a real user store (hashed passwords, not plaintext).
- **Signing** — the secret (or private key, for RS256) never leaves the
  server.
- **Verifying** — each protected endpoint verifies the token on the
  server before doing anything, rather than a client-side function
  deciding whether its own request is allowed.

Client-side storage also matters: `localStorage`/`sessionStorage` are
readable by any JS on the page, so they're vulnerable to XSS. Many
production apps instead keep the token in an httpOnly cookie set by the
server, which JS can't read at all — at the cost of needing CSRF
protection instead. That trade-off is the natural next thing to explore
once a real backend exists.

## Notes for extending this

- To add a platform, add one entry to `PLATFORM_CATALOG` in
  `src/api/mockApi.js` — no component changes needed.
- To persist posts across reloads, swap the mock API functions for real
  `fetch` calls; the thunks and reducers don't need to change shape.
- `selectors.js` is a good place to add `createSelector`-memoized
  derived data (e.g. posts filtered by platform, or per-platform send
  counts) as the app grows.
- To add a second protected route, follow the pattern in `App.jsx`:
  check `state.auth.user` and render `<LoginForm />` in its place if it's
  missing.
