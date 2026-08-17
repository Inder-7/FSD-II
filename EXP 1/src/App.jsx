const { useState, useMemo } = React;

/* --- Platform rule set --- */
const PLATFORMS = [
    { id: "x", name: "X", tag: "WIRE-01", accent: "#1D9BF0", limit: 280, warnAt: 0.9, requiresMedia: false, maxHashtags: 2, maxMentions: 10 },
    { id: "instagram", name: "Instagram", tag: "WIRE-02", accent: "#C13584", limit: 2200, warnAt: 0.9, requiresMedia: true, maxHashtags: 30, maxMentions: 20 },
    { id: "linkedin", name: "LinkedIn", tag: "WIRE-03", accent: "#0A66C2", limit: 3000, warnAt: 0.9, requiresMedia: false, maxHashtags: 5, maxMentions: 20 },
    { id: "facebook", name: "Facebook", tag: "WIRE-04", accent: "#395998", limit: 5000, warnAt: 0.9, requiresMedia: false, maxHashtags: 10, maxMentions: 20 },
];

/* --- Simple Helper Components for UI --- */
function InfoIcon() {
    return (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '4px', verticalAlign: 'middle' }}>
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
        </svg>
    );
}

function PostComposer() {
    const [content, setContent] = useState("");
    const [selected, setSelected] = useState(["x"]);
    const [hasMedia, setHasMedia] = useState(false);
    const [posts, setPosts] = useState([]);

    const hashtagCount = useMemo(() => (content.match(/#\w+/g) || []).length, [content]);
    const mentionCount = useMemo(() => (content.match(/@\w+/g) || []).length, [content]);

    const togglePlatform = (id) => {
        setSelected((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
    };

    const reports = useMemo(() => {
        return PLATFORMS.filter((p) => selected.includes(p.id)).map((p) => {
            const length = content.length;
            const percent = Math.min(length / p.limit, 1);
            const overLimit = length > p.limit;
            
            // Check cross-platform constraints
            const hashtagViolation = hashtagCount > p.maxHashtags;
            const mentionViolation = mentionCount > p.maxMentions;
            const mediaViolation = p.requiresMedia && !hasMedia;
            
            const blocking = overLimit || mediaViolation || hashtagViolation || mentionViolation;

            // Determine specific error text if something is blocking
            let errorMsg = "";
            if (overLimit) errorMsg = `Character limit exceeded (${length}/${p.limit})`;
            else if (mediaViolation) errorMsg = "Media required for this platform";
            else if (hashtagViolation) errorMsg = `Too many hashtags (Max ${p.maxHashtags})`;
            else if (mentionViolation) errorMsg = `Too many mentions (Max ${p.maxMentions})`;

            return { 
                ...p, 
                length, 
                percent, 
                overLimit, 
                blocking, 
                errorMsg,
                status: blocking ? "err" : "ok" 
            };
        });
    }, [content, selected, hasMedia, hashtagCount, mentionCount]);

    const canSend = selected.length > 0 && content.trim().length > 0 && !reports.some(r => r.blocking);

    const handleSend = () => {
        if (!canSend) return;
        
        const newPost = {
            id: Date.now(),
            text: content,
            platforms: selected.map(id => PLATFORMS.find(p => p.id === id).name),
            time: new Date().toLocaleTimeString()
        };
        
        setPosts((prevPosts) => [newPost, ...prevPosts]);
        setContent(""); // Clear composition field
    };

    return (
        <div className="pc-root">
            <div className="pc-header">
                <h2>Cross-Post Composer</h2>
                <div className="pc-counters">
                    <span>Hashtags: {hashtagCount}</span>
                    <span>Mentions: {mentionCount}</span>
                </div>
            </div>

            {/* Platform Selection Row */}
            <div className="pc-platform-selectors">
                {PLATFORMS.map((platform) => {
                    const isSelected = selected.includes(platform.id);
                    return (
                        <button
                            key={platform.id}
                            type="button"
                            className={`pc-chip ${isSelected ? "active" : ""}`}
                            style={{ '--accent': platform.accent }}
                            onClick={() => togglePlatform(platform.id)}
                        >
                            {platform.name}
                        </button>
                    );
                })}
            </div>

            {/* Input Editor Area */}
            <div className="pc-body">
                <textarea
                    className="pc-editor"
                    placeholder="What would you like to share?"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                />
                
                <label className="pc-media-toggle">
                    <input 
                        type="checkbox" 
                        checked={hasMedia} 
                        onChange={(e) => setHasMedia(e.target.checked)} 
                    />
                    <span>Attach Media Assets</span>
                </label>
            </div>

            {/* Active Validations & Status Indicators */}
            {reports.length > 0 && (
                <div className="pc-validation-panel">
                    <h3>Platform Checks</h3>
                    {reports.map((report) => (
                        <div key={report.id} className={`pc-report-row ${report.status}`}>
                            <div className="pc-report-info">
                                <strong>{report.name}</strong>
                                <span className="pc-report-tag">{report.tag}</span>
                            </div>
                            
                            {/* Visual limit visual track */}
                            <div className="pc-progress-container">
                                <div 
                                    className="pc-progress-bar" 
                                    style={{ 
                                        width: `${report.percent * 100}%`,
                                        backgroundColor: report.overLimit ? '#ff4d4f' : report.accent 
                                    }}
                                />
                            </div>

                            {/* Error warning string block */}
                            {report.blocking && (
                                <div className="pc-error-text">
                                    <InfoIcon /> {report.errorMsg}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
            
            {/* Outbox / Feed Display */}
            <div className="pc-manifest">
                <div className="pc-manifest-title">Local Post Feed</div>
                {posts.length === 0 ? (
                    <p className="pc-empty">No posts published yet.</p>
                ) : (
                    posts.map(post => (
                        <div key={post.id} className="pc-manifest-row">
                            <div className="pc-manifest-meta">Sent at {post.time} to: {post.platforms.join(', ')}</div>
                            <div className="pc-manifest-text">{post.text}</div>
                        </div>
                    ))
                )}
            </div>

            {/* Form submission controls */}
            <div className="pc-footer">
                <button className="pc-send" disabled={!canSend} onClick={handleSend} type="button">
                    Send to queue
                </button>
            </div>

            {/* Embedded styles for instant execution compatibility */}
            <style>{`
                .pc-root {
                    background: #1e1b2e;
                    color: #fff;
                    padding: 24px;
                    border-radius: 12px;
                    max-width: 600px;
                    margin: 20px auto;
                    font-family: system-ui, -apple-system, sans-serif;
                    box-shadow: 0 8px 24px rgba(0,0,0,0.2);
                }
                .pc-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid #2d2945;
                    padding-bottom: 12px;
                }
                .pc-header h2 { margin: 0; font-size: 20px; }
                .pc-counters span {
                    margin-left: 14px;
                    font-size: 13px;
                    color: #a9a2c4;
                }
                .pc-platform-selectors {
                    display: flex;
                    gap: 10px;
                    margin: 16px 0;
                }
                .pc-chip {
                    background: #2d2945;
                    border: 2px solid transparent;
                    color: #fff;
                    padding: 8px 16px;
                    border-radius: 20px;
                    cursor: pointer;
                    font-weight: 500;
                    transition: all 0.2s ease;
                }
                .pc-chip.active {
                    border-color: var(--accent);
                    background: rgba(255, 255, 255, 0.05);
                }
                .pc-body {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }
                .pc-editor {
                    width: 100%;
                    height: 120px;
                    background: #131120;
                    border: 1px solid #2d2945;
                    border-radius: 8px;
                    color: #fff;
                    padding: 12px;
                    box-sizing: border-box;
                    resize: vertical;
                    font-size: 15px;
                }
                .pc-editor:focus {
                    outline: 1px solid #6366f1;
                }
                .pc-media-toggle {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    cursor: pointer;
                    font-size: 14px;
                    color: #a9a2c4;
                }
                .pc-validation-panel {
                    margin-top: 20px;
                    background: #131120;
                    padding: 16px;
                    border-radius: 8px;
                }
                .pc-validation-panel h3 { margin: 0 0 12px 0; font-size: 14px; color: #a9a2c4; }
                .pc-report-row {
                    margin-bottom: 12px;
                    padding-bottom: 12px;
                    border-bottom: 1px solid #2d2945;
                }
                .pc-report-row:last-child { margin-bottom: 0; padding-bottom: 0; border: none; }
                .pc-report-info {
                    display: flex;
                    justify-content: space-between;
                    font-size: 14px;
                    margin-bottom: 6px;
                }
                .pc-report-tag { color: #64748b; font-size: 11px; }
                .pc-progress-container {
                    background: #2d2945;
                    height: 6px;
                    border-radius: 3px;
                    overflow: hidden;
                }
                .pc-progress-bar {
                    height: 100%;
                    transition: width 0.1s linear;
                }
                .pc-error-text {
                    color: #ff4d4f;
                    font-size: 12px;
                    margin-top: 6px;
                }
                .pc-manifest {
                    margin-top: 24px;
                    border-top: 2px dashed #2d2945;
                    padding-top: 16px;
                }
                .pc-manifest-title {
                    font-weight: 600;
                    color: #a9a2c4;
                    margin-bottom: 12px;
                }
                .pc-empty { font-size: 13px; color: #64748b; font-style: italic; }
                .pc-manifest-row {
                    background: #131120;
                    padding: 12px;
                    border-radius: 6px;
                    margin-bottom: 8px;
                }
                .pc-manifest-meta { color: #a9a2c4; font-size: 11px; }
                .pc-manifest-text { margin-top: 6px; font-size: 14px; line-height: 1.4; word-break: break-word; }
                .pc-footer {
                    margin-top: 20px;
                    display: flex;
                    justify-content: flex-end;
                }
                .pc-send {
                    background: #6366f1;
                    color: #fff;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 6px;
                    font-weight: 600;
                    cursor: pointer;
                }
                .pc-send:disabled {
                    background: #2d2945;
                    color: #64748b;
                    cursor: not-allowed;
                }
            `}</style>
        </div>
    );
}

// Fixed mounting driver call execution target
const container = document.getElementById("root");
const root = ReactRoot.createRoot ? ReactRoot.createRoot(container) : ReactDOM.createRoot(container);
root.render(<PostComposer />);