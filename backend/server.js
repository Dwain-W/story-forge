const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Story Forge backend is running." });
});

app.post("/generate-image", (req, res) => {
  const { prompt } = req.body;
  const safePrompt = prompt || "Story Forge";
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1d2c45" />
          <stop offset="100%" stop-color="#ff7a18" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill="url(#bg)" rx="28" />
      <text x="60" y="220" fill="#f8fafc" font-size="34" font-family="Arial, sans-serif">Story Forge Preview</text>
      <text x="60" y="280" fill="#dbe7f5" font-size="24" font-family="Arial, sans-serif">${safePrompt}</text>
    </svg>
  `;
  const result = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;

  res.json({ result });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
