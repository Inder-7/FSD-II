import { createSelector } from '@reduxjs/toolkit';

export const selectAllPlatforms = (state) =>
  state.platforms.allIds.map((id) => state.platforms.byId[id]);

export const selectPlatformById = (state, id) => state.platforms.byId[id];

export const selectAllPosts = (state) => state.posts.allIds.map((id) => state.posts.byId[id]);

export const selectDraft = (state) => state.posts.draft;

// Derives the full platform objects the draft currently targets.
// createSelector memoizes this so it only recomputes when its inputs change.
export const selectDraftPlatforms = createSelector(
  [selectDraft, (state) => state.platforms.byId],
  (draft, byId) => draft.platformIds.map((id) => byId[id]).filter(Boolean)
);

// Pure validation function — no Redux dependency, easy to unit test on its own.
export function evaluatePlatform(platform, draft) {
  const len = draft.text.length;
  const pct = Math.min(100, Math.round((len / platform.limit) * 100));
  const issues = [];
  let status = 'clear'; // clear | warn | hold | over

  if (len > platform.limit) {
    status = 'over';
    const over = len - platform.limit;
    issues.push(`${over} character${over === 1 ? '' : 's'} over the ${platform.limit} limit.`);
  } else if (pct >= 92) {
    status = 'warn';
    issues.push(`Close to the ${platform.limit} character limit.`);
  }

  if (platform.requiresMedia && !draft.hasMedia) {
    status = 'hold';
    issues.push('Requires at least one photo or video before it can go out.');
  }

  if (draft.mediaCount > platform.mediaMax) {
    status = 'over';
    const extra = draft.mediaCount - platform.mediaMax;
    issues.push(`Only ${platform.mediaMax} attachment${platform.mediaMax === 1 ? '' : 's'} allowed; trim ${extra}.`);
  }

  if (platform.softMin && len > 0 && len < platform.softMin && status === 'clear') {
    status = 'warn';
    issues.push(platform.softMinTip);
  }
  if (platform.softMax && len > platform.softMax && status === 'clear') {
    status = 'warn';
    issues.push(platform.softMaxTip);
  }

  return { len, pct, status, issues };
}
