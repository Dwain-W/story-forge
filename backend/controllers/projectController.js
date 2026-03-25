const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function createProject(req, res) {
  const { prompt, imageUrl } = req.body;
  const userId = req.user.userId;

  if (!prompt || !imageUrl) {
    return res.status(400).json({ error: "prompt and imageUrl are required" });
  }

  try {
    const project = await prisma.project.create({
      data: {
        userId,
        prompt,
        imageUrl
      }
    });

    res.status(201).json(project);
  } catch (error) {
    console.error("Error creating project:", error);
    res.status(500).json({ error: "Failed to create project" });
  }
}

async function getProjects(req, res) {
  try {
    const projects = await prisma.project.findMany({
      where: {
        userId: req.user.userId
      },
      orderBy: {
        createdAt: "desc"
      },
      include: {
        user: {
          select: {
            email: true
          }
        }
      }
    });

    res.json(projects);
  } catch (error) {
    console.error("Error fetching projects:", error);
    res.status(500).json({ error: "Failed to fetch projects" });
  }
}

module.exports = {
  createProject,
  getProjects
};
