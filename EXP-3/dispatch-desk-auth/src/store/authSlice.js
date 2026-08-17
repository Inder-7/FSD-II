import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { login as loginApi, getSession } from '../api/authApi';
import { saveToken, loadToken, clearToken } from '../auth/tokenStorage';

// Runs once on app start. If a token was left in storage from a previous
// visit, verify it's still valid (not expired, not tampered with) before
// trusting it — this is the client-side half of "stateless session
// management": there's no server session to ask, so the token itself has
// to carry enough to prove it's still good.
export const restoreSession = createAsyncThunk('auth/restore', async (_, { rejectWithValue }) => {
  const token = loadToken();
  if (!token) return rejectWithValue('No stored session.');
  try {
    const user = await getSession(token);
    return { token, user };
  } catch (err) {
    clearToken();
    return rejectWithValue(err.message);
  }
});

export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password, remember }, { rejectWithValue }) => {
    try {
      const { token } = await loginApi({ username, password });
      const user = await getSession(token); // decode+verify the token we just received
      saveToken(token, remember);
      return { token, user };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const initialState = {
  token: null,
  user: null, // decoded claims: { sub, name, role, iat, exp }
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
  restoreChecked: false, // has the on-load session check finished?
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      clearToken();
      state.token = null;
      state.user = null;
      state.status = 'idle';
      state.error = null;
    },
    // Dispatched by the session-expiry timer in App.jsx once the token's
    // exp claim has passed, so a stale login doesn't linger in the UI.
    sessionExpired(state) {
      clearToken();
      state.token = null;
      state.user = null;
      state.status = 'failed';
      state.error = 'Your session expired. Please log in again.';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(restoreSession.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
        state.restoreChecked = true;
      })
      .addCase(restoreSession.rejected, (state) => {
        state.status = 'idle';
        state.restoreChecked = true;
      })
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      });
  },
});

export const { logout, sessionExpired } = authSlice.actions;
export default authSlice.reducer;
