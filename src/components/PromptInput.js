function PromptInput({ prompt, setPrompt, handleGenerate }) {
  return (
    <section className="prompt-panel">
      <div className="prompt-heading">
        <h2>Create Prompt</h2>
        <p>Describe the scene, mood, or character you want to generate.</p>
      </div>

      <input
        className="prompt-input"
        type="text"
        placeholder="Enter your prompt..."
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
      />

      <button
        className="generate-button"
        onClick={handleGenerate}
      >
        Generate
      </button>
    </section>
  );
}

export default PromptInput;
