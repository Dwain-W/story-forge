import AuthPanel from "../components/AuthPanel";
import PromptInput from "../components/PromptInput";
import ImageGrid from "../components/ImageGrid";
import VideoPanel from "../components/VideoPanel";

function HomePage({
  prompt,
  setPrompt,
  images,
  handleGenerate,
  isGenerating,
  videoPrompt,
  setVideoPrompt,
  handleGenerateVideo,
  isVideoGenerating,
  videoStatus,
  videoUrl,
  authMode,
  setAuthMode,
  email,
  setEmail,
  password,
  setPassword,
  handleAuthSubmit,
  handleLogout,
  authMessage,
  currentUser,
  hasToken
}) {
  return (
    <main className="app-panel">
      <div className="app-copy">
        <p className="app-eyebrow">AI Story Studio</p>
        <h1>Story Forge</h1>
        <p className="app-subtitle">Turn an idea into a set of visual story concepts.</p>
      </div>

      <AuthPanel
        mode={authMode}
        setMode={setAuthMode}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        handleAuthSubmit={handleAuthSubmit}
        handleLogout={handleLogout}
        authMessage={authMessage}
        currentUser={currentUser}
        hasToken={hasToken}
      />

      <PromptInput
        prompt={prompt}
        setPrompt={setPrompt}
        handleGenerate={handleGenerate}
        isGenerating={isGenerating}
      />

      <VideoPanel
        videoPrompt={videoPrompt}
        setVideoPrompt={setVideoPrompt}
        handleGenerateVideo={handleGenerateVideo}
        isVideoGenerating={isVideoGenerating}
        videoStatus={videoStatus}
        videoUrl={videoUrl}
      />

      <ImageGrid images={images} />
    </main>
  );
}

export default HomePage;
