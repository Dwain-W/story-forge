const cloudinary = require("../config/cloudinary");

async function uploadImage(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: "Image file is required" });
  }

  try {
    const base64Image = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

    const uploadedImage = await cloudinary.uploader.upload(base64Image, {
      folder: "story-forge"
    });

    res.status(201).json({
      imageUrl: uploadedImage.secure_url,
      publicId: uploadedImage.public_id
    });
  } catch (error) {
    console.error("Error uploading image:", error);
    res.status(500).json({ error: "Failed to upload image" });
  }
}

module.exports = {
  uploadImage
};
