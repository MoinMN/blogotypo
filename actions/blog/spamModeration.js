import Blog from "@models/blog";
import User from "@models/user";
import { analyzeSpam } from "@lib/spam/analyzeSpam";
import { banBlog } from "@actions/admin/blog/banBlog";
import { banUser } from "@actions/admin/user/banUser";

export const BAN_THRESHOLD = 60;
export const REVIEW_THRESHOLD = 30;
export const STRIKE_LIMIT = 3;

const AUTO_PUBLISH_FIXED = true;

const SPAM_FIELDS = [
  "spamScore",
  "spamReasons",
  "spamDetectedAt",
  "spamStrikeApplied",
];

export function stripSpamFields(blog) {
  if (!blog) return blog;

  SPAM_FIELDS.forEach((field) => delete blog[field]);

  return blog;
}

async function getExistingBlogsForSpamCheck(excludeBlogId = null) {
  const query = {
    isBanned: { $ne: true },
    creatorBanned: { $ne: true },
  };

  if (excludeBlogId) {
    query._id = { $ne: excludeBlogId };
  }

  return Blog.find(query)
    .select("_id content")
    .sort({ date: -1 })
    .limit(100)
    .lean();
}

export async function evaluateBlogSpam({
  title,
  content,
  categories,
  excludeBlogId = null,
}) {
  const existingBlogs = await getExistingBlogsForSpamCheck(excludeBlogId);

  const result = analyzeSpam({
    title,
    content,
    categories,
    existingBlogs,
  });

  const score = result.score;

  const status =
    score >= BAN_THRESHOLD
      ? "banned"
      : score >= REVIEW_THRESHOLD
        ? "reviewing"
        : "published";

  return {
    score,
    reasons: result.reasons || [],
    status,
  };
}

export function buildModerationFields(
  spam,
  currentStatus = "published"
) {
  let status = spam.status;

  if (
    status === "published" &&
    currentStatus === "reviewing" &&
    !AUTO_PUBLISH_FIXED
  ) {
    status = "reviewing";
  }

  return {
    moderationStatus: status,
    isBanned: status === "banned",
    banReason:
      status === "banned"
        ? spam.reasons.join("; ").slice(0, 500)
        : null,
    spamScore: spam.score,
    spamReasons: spam.reasons,
    spamDetectedAt:
      status === "published" ? null : new Date(),
  };
}

// Ban a creator after reaching the strike limit.
async function banCreatorForSpam(creatorId, strikes) {
  const user = await User.findById(creatorId)
    .select("_id role isBanned")
    .lean();

  if (!user || user.role === "admin" || user.isBanned) {
    return false;
  }

  const result = await banUser(
    creatorId.toString(),
    `Account banned after reaching ${strikes} spam strikes`,
    null
  );

  return result.success && result.newlyBanned;
}

// Call after a blog has been saved with moderationStatus "banned".
export async function applySpamStrike({ blogId, creatorId }) {
  // Atomically ensure this blog only receives one strike.
  const flagged = await Blog.updateOne(
    {
      _id: blogId,
      spamStrikeApplied: { $ne: true },
      moderationStatus: "banned",
      isBanned: true,
    },
    {
      $set: {
        spamStrikeApplied: true,
      },
    }
  );

  if (!flagged.modifiedCount) {
    return {
      accountBanned: false,
      spamStrikes: null,
    };
  }

  // Increment creator's strike count.
  const user = await User.findOneAndUpdate(
    { _id: creatorId },
    { $inc: { spamStrikes: 1 } },
    { new: true }
  )
    .select("spamStrikes")
    .lean();

  if (!user) {
    return {
      accountBanned: false,
      spamStrikes: null,
    };
  }

  const strikes = user.spamStrikes;

  let accountBanned = false;

  if (strikes >= STRIKE_LIMIT) {
    accountBanned = await banCreatorForSpam(
      creatorId,
      strikes
    );
  }

  return {
    accountBanned,
    spamStrikes: strikes,
  };
}

// Apply the ban helper to a blog that has just crossed the ban threshold.
// The helper also applies the creator's strike.
export async function enforceBlogSpamBan({
  blogId,
  reason,
}) {
  const result = await banBlog(
    blogId.toString(),
    reason || "Blog automatically banned for spam"
  );

  return result;
}
