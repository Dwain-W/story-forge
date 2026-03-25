const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
  generateVideo,
  getVideoStatus
} = require("../controllers/videoController");

const router = express.Router();

router.post("/generate-video", authMiddleware, generateVideo);
router.get("/video-status/:jobId", authMiddleware, getVideoStatus);

module.exports = router;
