import ModerationStats from "@models/moderationstat";

export async function updateModerationStats(increments = {}) {
  const allowedFields = [
    "totalSpamDetected",
    "totalBlogsBanned",
    "totalBlogsDeleted",
    "totalUsersBanned",
    "totalBlogsSentForReview",
    "totalBlogsPublishedAfterReview",
    "totalBlogsCleared",
  ];

  const safeIncrements = {};

  for (const field of allowedFields) {
    const value = increments[field];

    if (Number.isInteger(value) && value > 0) {
      safeIncrements[field] = value;
    }
  }

  if (!Object.keys(safeIncrements).length) return;

  return ModerationStats.findOneAndUpdate(
    {},
    {
      $inc: safeIncrements,
      $setOnInsert: {},
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );
}
