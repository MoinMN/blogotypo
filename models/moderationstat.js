import mongoose from "mongoose";

const moderationStatsSchema = new mongoose.Schema(
  {
    totalSpamDetected: { type: Number, default: 0 },
    totalBlogsBanned: { type: Number, default: 0 },
    totalBlogsDeleted: { type: Number, default: 0 },
    totalUsersBanned: { type: Number, default: 0 },
    totalBlogsSentForReview: { type: Number, default: 0 },
    totalBlogsPublishedAfterReview: { type: Number, default: 0 },
    totalBlogsCleared: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const ModerationStats =
  mongoose.models.ModerationStats ||
  mongoose.model("ModerationStats", moderationStatsSchema);

export default ModerationStats;