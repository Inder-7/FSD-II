import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setDraftText, setDraftMedia, publishDraft } from '../store/postsSlice';
import { selectDraft, selectDraftPlatforms, evaluatePlatform } from '../store/selectors';
import StatusDial from './StatusDial';

export default function Composer() {
  const dispatch = useDispatch();
  const draft = useSelector(selectDraft);
  const draftPlatforms = useSelector(selectDraftPlatforms);
  const publishStatus = useSelector((state) => state.posts.publishStatus);
  const publishError = useSelector((state) => state.posts.publishError);

  const evaluations = draftPlatforms.map((p) => ({ platform: p, result: evaluatePlatform(p, draft) }));
  const blocking = evaluations.filter(
    ({ result }) => result.status === 'over' || result.status === 'hold'
  ).length;
  const canSend =
    draftPlatforms.length > 0 &&
    draft.text.trim().length > 0 &&
    blocking === 0 &&
    publishStatus !== 'loading';

  return (
    <div className="panel compose-panel">
      <p className="section-label">Write your dispatch</p>
      <textarea
        className="composer"
        placeholder="What are you sending out today?"
        value={draft.text}
        onChange={(e) => dispatch(setDraftText(e.target.value))}
      />

      <div className="media-row">
        <button
          type="button"
          className={`media-toggle ${draft.hasMedia ? 'on' : ''}`}
          onClick={() => dispatch(setDraftMedia({ hasMedia: !draft.hasMedia }))}
        >
          {draft.hasMedia ? '☑' : '☐'} Media attached
        </button>
        <div className="stepper">
          <span>Attachments</span>
          <button
            type="button"
            onClick={() => dispatch(setDraftMedia({ mediaCount: Math.max(0, draft.mediaCount - 1) }))}
            disabled={draft.mediaCount === 0}
          >
            –
          </button>
          <span>{draft.mediaCount}</span>
          <button
            type="button"
            onClick={() => dispatch(setDraftMedia({ mediaCount: Math.min(10, draft.mediaCount + 1) }))}
            disabled={draft.mediaCount === 10}
          >
            +
          </button>
        </div>
      </div>

      {evaluations.length > 0 && (
        <div className="dial-row">
          {evaluations.map(({ platform, result }) => (
            <StatusDial key={platform.id} platform={platform} result={result} />
          ))}
        </div>
      )}

      <div className="send-row">
        <button className="send-btn" disabled={!canSend} onClick={() => dispatch(publishDraft())}>
          {publishStatus === 'loading'
            ? 'Sending…'
            : `Send to ${draftPlatforms.length || 0} destination${draftPlatforms.length === 1 ? '' : 's'}`}
        </button>
        {!canSend && draftPlatforms.length > 0 && draft.text.trim().length > 0 && publishStatus !== 'loading' && (
          <span className="send-note">
            Resolve {blocking} issue{blocking === 1 ? '' : 's'} before sending.
          </span>
        )}
        {draftPlatforms.length === 0 && (
          <span className="send-note">Pick at least one destination to start your dispatch.</span>
        )}
        {publishStatus === 'failed' && <span className="send-note error">{publishError}</span>}
      </div>
    </div>
  );
}
