require("dotenv").config();
const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const generateRoutes = require("./routes/generateRoutes");
const projectRoutes = require("./routes/projectRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const videoRoutes = require("./routes/videoRoutes");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Story Forge backend is running." });
});

app.use(generateRoutes);
app.use(projectRoutes);
app.use(authRoutes);
app.use(uploadRoutes);
app.use(videoRoutes);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
