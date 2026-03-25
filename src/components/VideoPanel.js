function VideoPanel({
  videoPrompt,
  setVideoPrompt,
  handleGenerateVideo,
  isVideoGenerating,
  videoStatus,
  videoUrl
}) {
  return (
    <section className="video-panel">
      <div className="video-panel-heading">
        <h2>Video Generator</h2>
        <p>Submit a prompt, then watch the mock video job move through processing.</p>
      </div>

      <input
        className="prompt-input"
        type="text"
        placeholder="Enter a video prompt..."
        value={videoPrompt}
        onChange={(e) => setVideoPrompt(e.target.value)}
        disabled={isVideoGenerating}
      />

      <button className="generate-button" onClick={handleGenerateVideo} disabled={isVideoGenerating}>
        {isVideoGenerating ? "Submitting Video..." : "Generate Video"}
      </button>

      {videoStatus && <p className="video-status">{videoStatus}</p>}

      {videoUrl && (
        <div className="video-preview-card">
          <video className="video-preview" src={videoUrl} controls />
        </div>
      )}
    </section>
  );
}

export default VideoPanel;
