import { createToken, verifyToken } from '../auth/jwt';

// Stand-in signing secret. In a real system this never leaves the
// server. It's exported only so the token inspector UI can prove, on
// screen, that decoding needs no secret but verifying does.
export const DEMO_JWT_SECRET = 'dispatch-desk-demo-secret';

const TOKEN_LIFETIME_SECONDS = 5 * 60; // short-lived on purpose, so expiry is easy to observe

const MOCK_USERS = [
  { id: 'u1', username: 'newsroom', password: 'dispatch123', name: 'Sam Rivera', role: 'editor' },
  { id: 'u2', username: 'intern', password: 'firstweek', name: 'Priya Nair', role: 'contributor' },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Simulates POST /login. Checks credentials against a static user list,
 * then issues a signed JWT carrying the claims a real backend would
 * embed (subject, name, role, expiry).
 */
export async function login({ username, password }) {
  await wait(600);

  const user = MOCK_USERS.find((u) => u.username === username);
  if (!user || user.password !== password) {
    throw new Error('Incorrect username or password.');
  }

  const token = await createToken(
    { sub: user.id, name: user.name, role: user.role },
    DEMO_JWT_SECRET,
    TOKEN_LIFETIME_SECONDS
  );

  return { token };
}

/**
 * Simulates an endpoint that trusts nothing but the bearer token —
 * the stateless part of "stateless authentication". No server-side
 * session lookup, just verify-and-decode.
 */
export async function getSession(token) {
  await wait(200);
  const result = await verifyToken(token, DEMO_JWT_SECRET);
  if (!result.valid) {
    throw new Error(result.reason);
  }
  return result.payload;
}
