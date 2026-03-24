import { useState } from "react";
import "./App.css";
import HomePage from "./pages/HomePage";

function App() {
  const [prompt, setPrompt] = useState("");
  const [images, setImages] = useState([]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    try {
      const response = await fetch("http://localhost:5000/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt })
      });

      const data = await response.json();

      const nextImage = {
        id: Date.now(),
        title: prompt,
        status: "Ready",
        imageUrl: data.result
      };

      setImages((currentImages) => [...currentImages, nextImage]);
      setPrompt("");
    } catch (error) {
      console.error("Error calling backend:", error);
    }
  };

  return (
    <div className="app-shell">
      <div className="app-backdrop" />
      <HomePage
        prompt={prompt}
        setPrompt={setPrompt}
        images={images}
        handleGenerate={handleGenerate}
      />
    </div>
  );
}

export default App;
