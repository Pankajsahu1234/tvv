// src/controllers/vlogController.js

// const { getVideoDurationInSeconds } = require('get-video-duration');
const prisma = require('../../prisma/client');

// ESM package ko CommonJS mein use karne ka fix
const getVideoDurationInSeconds = async (filePath) => {
  const { getVideoDurationInSeconds } = await import('get-video-duration');
  return await getVideoDurationInSeconds(filePath);
};

// Upload vlog controller
const uploadVlog = async (req, res) => {
  try {
    const { title } = req.body;
    const files = req.files;

    if (!files?.video?.[0] || !files?.thumbnail?.[0]) {
      return res.status(400).json({ message: "Both video and thumbnail are required" });
    }

    const videoPath = `/uploads/videos/${files.video[0].filename}`;
    const thumbnailPath = `/uploads/thumbnails/${files.thumbnail[0].filename}`;

    // Video duration nikalna
    const durationInSeconds = await getVideoDurationInSeconds(files.video[0].path);
    const formattedDuration = new Date(durationInSeconds * 1000).toISOString().substring(14, 19); // mm:ss

    // New vlog create karna
    const newVlog = await prisma.vlogs.create({
      data: {
        title: title?.trim() || "Untitled Vlog",
        video_url: videoPath,
        thumbnail_url: thumbnailPath,
        duration: formattedDuration,
        views: 0,
        likes: 0,
        // created_at automatically handle ho jayega by default(now())
      },
    });

    res.status(201).json({
      message: "Vlog uploaded successfully",
      vlog: {
        ...newVlog,
        id: Number(newVlog.id), // BigInt ko Number mein convert
      },
    });
  } catch (error) {
    console.error("Upload Vlog Error:", error);
    res.status(500).json({
      message: "Failed to upload vlog",
      error: error.message,
    });
  }
};

// Get all vlogs controller
const getVlogs = async (req, res) => {
  try {
    const vlogs = await prisma.vlogs.findMany({
      orderBy: { created_at: 'desc' },
    });

    // BigInt issue fix: id ko Number mein convert kar rahe hain
    const formattedVlogs = vlogs.map((vlog) => ({
      ...vlog,
      id: Number(vlog.id),
      views: Number(vlog.views),
      likes: Number(vlog.likes),
    }));

    res.status(200).json(formattedVlogs);
  } catch (error) {
    console.error("Fetch Vlogs Error:", error);
    res.status(500).json({ message: "Error fetching vlogs", error: error.message });
  }
};

// Increment views
const incrementViews = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({ message: "Valid vlog ID is required" });
    }

    const updatedVlog = await prisma.vlogs.update({
      where: { id: parseInt(id) },
      data: { views: { increment: 1 } },
    });

    res.status(200).json({
      message: "Views updated successfully",
      views: Number(updatedVlog.views),
    });
  } catch (error) {
    console.error("Increment Views Error:", error);
    res.status(500).json({ message: "Error updating views", error: error.message });
  }
};

// Like vlog
const likeVlog = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(id)) {
      return res.status(400).json({ message: "Valid vlog ID is required" });
    }

    const updatedVlog = await prisma.vlogs.update({
      where: { id: parseInt(id) },
      data: { likes: { increment: 1 } },
    });

    res.status(200).json({
      message: "Like added successfully",
      likes: Number(updatedVlog.likes),
    });
  } catch (error) {
    console.error("Like Vlog Error:", error);
    res.status(500).json({ message: "Error updating likes", error: error.message });
  }
};

module.exports = {
  uploadVlog,
  getVlogs,
  incrementViews,
  likeVlog,
};