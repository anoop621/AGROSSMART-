
const express = require("express");
const mongoose = require("mongoose");
const CommunityPost = require("../models/CommunityPost");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Protect all community routes
router.use(authMiddleware);

// GET ALL COMMUNITY POSTS
router.get("/posts", async (req, res) => {
  try {
    const posts = await CommunityPost.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({
      success: true,
      posts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load community posts"
    });
  }
});

// CREATE A POST
router.post("/posts", async (req, res) => {
  try {
    const farmerId = req.user?.id || req.user?._id;
    const { content, village, category } = req.body;

    if (!farmerId || !mongoose.isValidObjectId(farmerId)) {
      return res.status(401).json({
        success: false,
        message: "Please log in again"
      });
    }

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "Post content is required"
      });
    }

    const Farmer = require("../models/Farmer");
    const farmer = await Farmer.findById(farmerId);

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer account not found"
      });
    }

    const post = await CommunityPost.create({
      farmerId,
      farmerName: farmer.name,
      village: village || "Not specified",
      category: category || "Question",
      content: content.trim()
    });

    res.status(201).json({
      success: true,
      message: "Post published successfully",
      post
    });
   } catch (error) {
    console.error("COMMUNITY POST ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Unable to publish post"
    });
  }
});

// LIKE OR UNLIKE A POST
router.post("/posts/:id/like", async (req, res) => {
  try {
    const farmerId = req.user?.id || req.user?._id;
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id) ||
        !mongoose.isValidObjectId(farmerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request"
      });
    }

    const post = await CommunityPost.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    const alreadyLiked = post.likes.some(
      likedId => likedId.toString() === farmerId.toString()
    );

    if (alreadyLiked) {
      post.likes.pull(farmerId);
    } else {
      post.likes.addToSet(farmerId);
    }

    await post.save();

    res.json({
      success: true,
      liked: !alreadyLiked,
      likes: post.likes.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update like"
    });
  }
});

// ADD A COMMENT
router.post("/posts/:id/comments", async (req, res) => {
  try {
    const farmerId = req.user?.id || req.user?._id;
    const { id } = req.params;
    const { text } = req.body;

    if (!mongoose.isValidObjectId(id) ||
        !mongoose.isValidObjectId(farmerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request"
      });
    }

    if (!text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot be empty"
      });
    }

    const Farmer = require("../models/Farmer");
    const farmer = await Farmer.findById(farmerId);

    if (!farmer) {
      return res.status(404).json({
        success: false,
        message: "Farmer account not found"
      });
    }

    const post = await CommunityPost.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found"
      });
    }

    post.comments.push({
      farmerId,
      farmerName: farmer.name,
      text: text.trim()
    });

    await post.save();

    res.status(201).json({
      success: true,
      message: "Comment added",
      comments: post.comments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to add comment"
    });
  }
});

// DELETE YOUR OWN POST
router.delete("/posts/:id", async (req, res) => {
  try {
    const farmerId = req.user?.id || req.user?._id;
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id) ||
        !mongoose.isValidObjectId(farmerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid request"
      });
    }

    const post = await CommunityPost.findOneAndDelete({
      _id: id,
      farmerId
    });

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found or you cannot delete this post"
      });
    }

    res.json({
      success: true,
      message: "Post deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete post"
    });
  }
});

module.exports = router;
