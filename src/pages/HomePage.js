import PromptInput from "../components/PromptInput";
import ImageGrid from "../components/ImageGrid";

function HomePage({ prompt, setPrompt, images, handleGenerate }) {
  return (
    <main className="app-panel">
      <div className="app-copy">
        <p className="app-eyebrow">AI Story Studio</p>
        <h1>Story Forge</h1>
        <p className="app-subtitle">Turn an idea into a set of visual story concepts.</p>
      </div>

      <PromptInput
        prompt={prompt}
        setPrompt={setPrompt}
        handleGenerate={handleGenerate}
      />

      <ImageGrid images={images} />
    </main>
  );
}

export default HomePage;
