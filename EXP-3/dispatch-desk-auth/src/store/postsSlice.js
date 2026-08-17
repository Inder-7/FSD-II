import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  fetchInitialPosts as fetchInitialPostsApi,
  publishPost as publishPostApi,
} from '../api/mockApi';

export const fetchInitialPosts = createAsyncThunk('posts/fetchInitial', async () => {
  return await fetchInitialPostsApi();
});

// Reads the current draft AND the current auth token straight out of
// state via getState, so callers just dispatch(publishDraft()) with no
// arguments. The token travels with the request exactly like an
// Authorization header would on a real fetch call.
export const publishDraft = createAsyncThunk(
  'posts/publishDraft',
  async (_, { getState, rejectWithValue }) => {
    const { draft } = getState().posts;
    const { token } = getState().auth;
    try {
      return await publishPostApi(draft, token);
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

const emptyDraft = () => ({
  text: '',
  platformIds: [],
  hasMedia: false,
  mediaCount: 0,
});

// Normalized shape for posts (byId / allIds), same pattern as platforms,
// plus a single "draft" object for the post currently being composed.
const initialState = {
  draft: emptyDraft(),
  byId: {},
  allIds: [],
  fetchStatus: 'idle',
  publishStatus: 'idle', // idle | loading | succeeded | failed
  publishError: null,
};

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {
    setDraftText(state, action) {
      state.draft.text = action.payload;
    },
    toggleDraftPlatform(state, action) {
      const id = action.payload;
      state.draft.platformIds = state.draft.platformIds.includes(id)
        ? state.draft.platformIds.filter((p) => p !== id)
        : [...state.draft.platformIds, id];
    },
    setDraftMedia(state, action) {
      Object.assign(state.draft, action.payload);
    },
    resetDraft(state) {
      state.draft = emptyDraft();
    },
    deletePost(state, action) {
      const id = action.payload;
      delete state.byId[id];
      state.allIds = state.allIds.filter((postId) => postId !== id);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchInitialPosts.pending, (state) => {
        state.fetchStatus = 'loading';
      })
      .addCase(fetchInitialPosts.fulfilled, (state, action) => {
        state.fetchStatus = 'succeeded';
        action.payload.forEach((post) => {
          state.byId[post.id] = post;
          state.allIds.push(post.id);
        });
      })
      .addCase(fetchInitialPosts.rejected, (state) => {
        state.fetchStatus = 'failed';
      })
      .addCase(publishDraft.pending, (state) => {
        state.publishStatus = 'loading';
        state.publishError = null;
      })
      .addCase(publishDraft.fulfilled, (state, action) => {
        const post = action.payload;
        state.byId[post.id] = post;
        state.allIds.unshift(post.id);
        state.draft = emptyDraft();
        state.publishStatus = 'succeeded';
      })
      .addCase(publishDraft.rejected, (state, action) => {
        state.publishStatus = 'failed';
        state.publishError = action.payload || action.error.message;
      });
  },
});

export const { setDraftText, toggleDraftPlatform, setDraftMedia, resetDraft, deletePost } =
  postsSlice.actions;

export default postsSlice.reducer;
