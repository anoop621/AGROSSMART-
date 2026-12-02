
const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farmer",
      required: true
    },
    farmerName: {
      type: String,
      required: true,
      trim: true
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    }
  },
  { timestamps: true }
);

const communityPostSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farmer",
      required: true
    },
    farmerName: {
      type: String,
      required: true,
      trim: true
    },
    village: {
      type: String,
      default: "Not specified",
      trim: true
    },
   category: {
  type: String,
  enum: [
    "General Discussion",
    "Ask a Question",
    "Crop Problem",
    "Farming Tip",
    "Success Story",
    "Organic Farming"
  ],
  default: "General Discussion"
},
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 3000
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Farmer"
    }],
    comments: [commentSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("CommunityPost", communityPostSchema);
