import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchPlatforms as fetchPlatformsApi } from '../api/mockApi';

// Async thunk: goes through pending -> fulfilled/rejected automatically.
export const fetchPlatforms = createAsyncThunk('platforms/fetch', async () => {
  return await fetchPlatformsApi();
});

// Normalized shape: byId for O(1) lookups, allIds to preserve order.
const initialState = {
  byId: {},
  allIds: [],
  status: 'idle', // idle | loading | succeeded | failed
  error: null,
};

const platformsSlice = createSlice({
  name: 'platforms',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlatforms.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchPlatforms.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.byId = {};
        state.allIds = [];
        action.payload.forEach((platform) => {
          state.byId[platform.id] = platform;
          state.allIds.push(platform.id);
        });
      })
      .addCase(fetchPlatforms.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      });
  },
});

export default platformsSlice.reducer;
