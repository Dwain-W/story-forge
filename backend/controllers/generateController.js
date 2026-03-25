const { PrismaClient } = require("@prisma/client");
const cloudinary = require("../config/cloudinary");

const prisma = new PrismaClient();
const COMFYUI_URL = process.env.COMFYUI_URL || "http://127.0.0.1:8188";
const IMAGE_PROVIDER = process.env.IMAGE_PROVIDER || "comfyui";

function escapeXml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function getComfyCheckpointName() {
  if (process.env.COMFYUI_MODEL_NAME) {
    return process.env.COMFYUI_MODEL_NAME;
  }

  const response = await fetch(`${COMFYUI_URL}/models/checkpoints`);
  const checkpoints = await response.json();

  if (!response.ok || !Array.isArray(checkpoints) || checkpoints.length === 0) {
    throw new Error("No ComfyUI checkpoints available");
  }

  return checkpoints[0];
}

function buildComfyWorkflow(prompt, checkpointName) {
  return {
    "4": {
      inputs: {
        ckpt_name: checkpointName
      },
      class_type: "CheckpointLoaderSimple"
    },
    "5": {
      inputs: {
        width: 512,
        height: 512,
        batch_size: 1
      },
      class_type: "EmptyLatentImage"
    },
    "6": {
      inputs: {
        text: prompt,
        clip: ["4", 1]
      },
      class_type: "CLIPTextEncode"
    },
    "7": {
      inputs: {
        text: "blurry, distorted, low quality",
        clip: ["4", 1]
      },
      class_type: "CLIPTextEncode"
    },
    "3": {
      inputs: {
        seed: Math.floor(Math.random() * 1000000000),
        steps: 20,
        cfg: 7,
        sampler_name: "euler",
        scheduler: "normal",
        denoise: 1,
        model: ["4", 0],
        positive: ["6", 0],
        negative: ["7", 0],
        latent_image: ["5", 0]
      },
      class_type: "KSampler"
    },
    "8": {
      inputs: {
        samples: ["3", 0],
        vae: ["4", 2]
      },
      class_type: "VAEDecode"
    },
    "9": {
      inputs: {
        filename_prefix: "StoryForge",
        images: ["8", 0]
      },
      class_type: "SaveImage"
    }
  };
}

async function generateWithComfyUI(prompt) {
  const checkpointName = await getComfyCheckpointName();
  const workflow = buildComfyWorkflow(prompt, checkpointName);

  const promptResponse = await fetch(`${COMFYUI_URL}/prompt`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ prompt: workflow })
  });

  const promptData = await promptResponse.json();

  if (!promptResponse.ok || !promptData.prompt_id) {
    throw new Error("ComfyUI prompt submission failed");
  }

  for (let attempt = 0; attempt < 60; attempt += 1) {
    await sleep(1000);

    const historyResponse = await fetch(`${COMFYUI_URL}/history/${promptData.prompt_id}`);
    const historyData = await historyResponse.json();

    if (!historyResponse.ok) {
      continue;
    }

    const promptHistory = historyData[promptData.prompt_id];

    if (!promptHistory || !promptHistory.outputs) {
      continue;
    }

    const outputWithImage = Object.values(promptHistory.outputs).find(
      (output) => Array.isArray(output.images) && output.images.length > 0
    );

    if (!outputWithImage) {
      continue;
    }

    const image = outputWithImage.images[0];
    const imageUrl =
      `${COMFYUI_URL}/view?filename=${encodeURIComponent(image.filename)}` +
      `&subfolder=${encodeURIComponent(image.subfolder || "")}` +
      `&type=${encodeURIComponent(image.type || "output")}`;

    return imageUrl;
  }

  throw new Error("ComfyUI generation timed out");
}

async function generateWithMock(prompt) {
  const safePrompt = escapeXml(prompt || "Story Forge");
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

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

async function generateImage(req, res) {
  const { prompt } = req.body;
  const userId = req.user.userId;

  if (!prompt) {
    return res.status(400).json({ error: "prompt is required" });
  }

  try {
    let imageUrl;

    if (IMAGE_PROVIDER === "comfyui") {
      imageUrl = await generateWithComfyUI(prompt);
    } else {
      const generatedImage = await generateWithMock(prompt);
      imageUrl = generatedImage;

      try {
        const uploadedImage = await cloudinary.uploader.upload(generatedImage, {
          folder: "story-forge/generated",
          resource_type: "image"
        });

        imageUrl = uploadedImage.secure_url;
      } catch (uploadError) {
        console.error("Cloudinary upload failed, falling back to inline image:", uploadError.message);
      }
    }

    const project = await prisma.project.create({
      data: {
        userId,
        prompt,
        imageUrl
      }
    });

    res.status(201).json({
      result: imageUrl,
      project
    });
  } catch (error) {
    console.error("Error generating image:", error);
    res.status(500).json({ error: "Failed to generate image" });
  }
}

module.exports = {
  generateImage
};
