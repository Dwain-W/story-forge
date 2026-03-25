const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const MOCK_VIDEO_URL =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

async function generateVideo(req, res) {
  const { prompt } = req.body;
  const userId = req.user.userId;

  if (!prompt || !prompt.trim()) {
    return res.status(400).json({ error: "prompt is required" });
  }

  try {
    const providerJobId = `mock-video-${Date.now()}`;

    const project = await prisma.project.create({
      data: {
        userId,
        prompt,
        type: "video",
        status: "processing",
        providerJobId
      }
    });

    // Mock async completion so the frontend can experience a real polling flow.
    setTimeout(async () => {
      try {
        await prisma.project.update({
          where: { id: project.id },
          data: {
            status: "completed",
            outputUrl: MOCK_VIDEO_URL
          }
        });
      } catch (error) {
        console.error("Error completing mock video job:", error);
      }
    }, 8000);

    res.status(202).json({
      jobId: project.id,
      providerJobId,
      status: project.status
    });
  } catch (error) {
    console.error("Error starting video job:", error);
    res.status(500).json({ error: "Failed to start video generation" });
  }
}

async function getVideoStatus(req, res) {
  const { jobId } = req.params;
  const userId = req.user.userId;

  try {
    const project = await prisma.project.findFirst({
      where: {
        id: jobId,
        userId,
        type: "video"
      }
    });

    if (!project) {
      return res.status(404).json({ error: "Video job not found" });
    }

    res.json({
      jobId: project.id,
      status: project.status,
      outputUrl: project.outputUrl,
      errorMessage: project.errorMessage
    });
  } catch (error) {
    console.error("Error checking video status:", error);
    res.status(500).json({ error: "Failed to fetch video status" });
  }
}

module.exports = {
  generateVideo,
  getVideoStatus
};
