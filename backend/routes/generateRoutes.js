const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { generateImage } = require("../controllers/generateController");

const router = express.Router();

router.post("/generate-image", authMiddleware, generateImage);

module.exports = router;
