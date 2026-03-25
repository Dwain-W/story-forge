import { useEffect, useState } from "react";
import "./App.css";
import HomePage from "./pages/HomePage";

function App() {
  const [prompt, setPrompt] = useState("");
  const [images, setImages] = useState([]);
  const [authMode, setAuthMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMessage, setAuthMessage] = useState("");
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [videoPrompt, setVideoPrompt] = useState("");
  const [isVideoGenerating, setIsVideoGenerating] = useState(false);
  const [videoStatus, setVideoStatus] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const clearSession = (message = "Session cleared.") => {
    setToken("");
    setCurrentUser(null);
    setImages([]);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setAuthMessage(message);
  };

  const loadProjects = async (sessionToken) => {
    try {
      const response = await fetch("http://localhost:5000/projects", {
        headers: {
          Authorization: `Bearer ${sessionToken}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          clearSession("Session expired. Please log in again.");
          return;
        }
        setAuthMessage(data.error || "Could not load saved projects.");
        return;
      }

      const savedImages = data.map((project) => ({
        id: project.id,
        title: project.prompt,
        status: project.status === "completed" ? "Saved" : project.status,
        imageUrl: project.imageUrl
      })).filter((project) => project.imageUrl);

      setImages(savedImages);
    } catch (error) {
      console.error("Error loading saved projects:", error);
      setAuthMessage("Could not load saved projects.");
    }
  };

  const handleLogout = () => {
    clearSession("Logged out successfully.");
  };

  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (savedToken) {
      setToken(savedToken);
      loadProjects(savedToken);
    }

    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
      setAuthMessage("Session restored from local storage.");
    }
  }, []);

  const handleAuthSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      setAuthMessage("Email and password are required.");
      return;
    }

    const endpoint =
      authMode === "login"
        ? "http://localhost:5000/login"
        : "http://localhost:5000/signup";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      });

      const data = await response.json();

      if (!response.ok) {
        setAuthMessage(data.error || "Authentication failed.");
        return;
      }

      if (authMode === "signup") {
        setAuthMessage("Account created. You can log in now.");
        setAuthMode("login");
        setPassword("");
        return;
      }

      setToken(data.token);
      setCurrentUser(data.user);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      setAuthMessage("Login successful.");
      setPassword("");
      loadProjects(data.token);
    } catch (error) {
      console.error("Error with auth request:", error);
      setAuthMessage("Could not connect to the auth server.");
    }
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setAuthMessage("Please enter a prompt before generating.");
      return;
    }
    if (!token) {
      setAuthMessage("Please log in before generating an image.");
      return;
    }

    try {
      setIsGenerating(true);
      setAuthMessage("Generating your image...");
      const response = await fetch("http://localhost:5000/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ prompt })
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          clearSession("Session expired. Please log in again.");
          return;
        }
        setAuthMessage(data.error || "Image generation failed.");
        return;
      }

      const nextImage = {
        id: data.project.id,
        title: prompt,
        status: "Saved",
        imageUrl: data.result
      };

      setImages((currentImages) => [...currentImages, nextImage]);
      setAuthMessage("Image generated, uploaded, and saved.");
      setPrompt("");
    } catch (error) {
      console.error("Error calling backend:", error);
      setAuthMessage("Could not generate an image right now.");
    } finally {
      setIsGenerating(false);
    }
  };

  const pollVideoStatus = async (jobId, sessionToken) => {
    for (let attempt = 0; attempt < 15; attempt += 1) {
      await new Promise((resolve) => {
        setTimeout(resolve, 2000);
      });

      try {
        const response = await fetch(`http://localhost:5000/video-status/${jobId}`, {
          headers: {
            Authorization: `Bearer ${sessionToken}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          setVideoStatus(data.error || "Could not fetch video status.");
          setIsVideoGenerating(false);
          return;
        }

        if (data.status === "completed") {
          setVideoStatus("Video completed.");
          setVideoUrl(data.outputUrl || "");
          setVideoPrompt("");
          setIsVideoGenerating(false);
          return;
        }

        if (data.status === "failed") {
          setVideoStatus(data.errorMessage || "Video generation failed.");
          setIsVideoGenerating(false);
          return;
        }

        setVideoStatus(`Video job status: ${data.status}`);
      } catch (error) {
        console.error("Error polling video status:", error);
        setVideoStatus("Could not poll video status.");
        setIsVideoGenerating(false);
        return;
      }
    }

    setVideoStatus("Video is still processing. Check again shortly.");
    setIsVideoGenerating(false);
  };

  const handleGenerateVideo = async () => {
    if (!videoPrompt.trim()) {
      setVideoStatus("Please enter a video prompt before generating.");
      return;
    }

    if (!token) {
      setAuthMessage("Please log in before generating a video.");
      return;
    }

    try {
      setIsVideoGenerating(true);
      setVideoUrl("");
      setVideoStatus("Submitting video job...");

      const response = await fetch("http://localhost:5000/generate-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ prompt: videoPrompt })
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          clearSession("Session expired. Please log in again.");
          setIsVideoGenerating(false);
          return;
        }

        setVideoStatus(data.error || "Video generation failed to start.");
        setIsVideoGenerating(false);
        return;
      }

      setVideoStatus("Video job accepted. Polling for completion...");
      await pollVideoStatus(data.jobId, token);
    } catch (error) {
      console.error("Error starting video generation:", error);
      setVideoStatus("Could not start video generation.");
      setIsVideoGenerating(false);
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
        isGenerating={isGenerating}
        videoPrompt={videoPrompt}
        setVideoPrompt={setVideoPrompt}
        handleGenerateVideo={handleGenerateVideo}
        isVideoGenerating={isVideoGenerating}
        videoStatus={videoStatus}
        videoUrl={videoUrl}
        authMode={authMode}
        setAuthMode={setAuthMode}
        email={email}
        setEmail={setEmail}
        password={password}
        setPassword={setPassword}
        handleAuthSubmit={handleAuthSubmit}
        handleLogout={handleLogout}
        authMessage={authMessage}
        currentUser={currentUser}
        hasToken={Boolean(token)}
      />
    </div>
  );
}

export default App;
