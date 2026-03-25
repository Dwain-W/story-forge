const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const {
  createProject,
  getProjects
} = require("../controllers/projectController");

const router = express.Router();

router.post("/create-project", authMiddleware, createProject);
router.get("/projects", authMiddleware, getProjects);

module.exports = router;
