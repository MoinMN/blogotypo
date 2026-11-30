import { after } from "next/server";
import Blog from "@models/blog";
import User from "@models/user";
import { sendMail } from "@lib/mail/sendMail";
import { analyzeSpam } from "@lib/spam/analyzeSpam";
import bannedTemplate from "@utils/templates/bannedUserTemplate";

export const BAN_THRESHOLD = 60; // score >= 60 -> blog banned (a strike)
export const REVIEW_THRESHOLD = 30; // score >= 30 -> blog under review
export const STRIKE_LIMIT = 3; // 3 banned blogs -> account banned

// A "reviewing" blog that is edited and now scores clean goes back to
// "published" by itself. Set to false to keep it in review for an admin.
const AUTO_PUBLISH_FIXED = true;

const SPAM_FIELDS = ["spamScore", "spamReasons", "spamDetectedAt", "spamStrikeApplied"];

// Spam internals are never sent to the client
export function stripSpamFields(blog) {
  if (!blog) return blog;
  SPAM_FIELDS.forEach((field) => delete blog[field]);
  return blog;
}

// Recent public blogs, used by analyzeSpam to spot duplicated content
async function getExistingBlogsForSpamCheck(excludeBlogId = null) {
  const query = {
    isBanned: { $ne: true },
    creatorBanned: { $ne: true },
  };

  if (excludeBlogId) query._id = { $ne: excludeBlogId };

  return Blog.find(query).select("_id content").sort({ date: -1 }).limit(100).lean();
}

// Score a blog -> { score, reasons, status: "published" | "reviewing" | "banned" }
export async function evaluateBlogSpam({ title, content, categories, excludeBlogId = null }) {
  const existingBlogs = await getExistingBlogsForSpamCheck(excludeBlogId);

  const result = analyzeSpam({ title, content, categories, existingBlogs });
  const score = result.score;

  const status =
    score >= BAN_THRESHOLD ? "banned" : score >= REVIEW_THRESHOLD ? "reviewing" : "published";

  return { score, reasons: result.reasons || [], status };
}

// Fields to save on the blog for a spam result.
// currentStatus is the blog's status before this edit ("published" for new blogs).
export function buildModerationFields(spam, currentStatus = "published") {
  let status = spam.status;

  // Fixed blog: back from review to published
  if (status === "published" && currentStatus === "reviewing" && !AUTO_PUBLISH_FIXED) {
    status = "reviewing";
  }

  return {
    moderationStatus: status,
    isBanned: status === "banned",
    banReason: status === "banned" ? spam.reasons.join("; ").slice(0, 500) : null,
    spamScore: spam.score,
    spamReasons: spam.reasons,
    spamDetectedAt: status === "published" ? null : new Date(),
  };
}

// Ban the account, hide all its blogs, send the ban email AFTER the response.
// Returns true only if this call banned the user (admins / already banned = false).
async function banUserForSpam(userId, strikes) {
  const user = await User.findOneAndUpdate(
    { _id: userId, role: { $ne: "admin" }, isBanned: { $ne: true } },
    {
      $set: {
        isBanned: true,
        bannedAt: new Date(),
        banReason: `Account banned due to ${STRIKE_LIMIT} or more spam blogs`,
        bannedBy: null,
        spamStrikes: strikes,
      },
    },
    { strict: false }
  )
    .select("email name")
    .lean();

  if (!user) return false;

  await Blog.updateMany({ creator: userId }, { $set: { creatorBanned: true } }, { strict: false });

  if (user.email) {
    after(async () => {
      try {
        await sendMail({
          to: user.email,
          subject: "Your Blogotypo Account Has Been Banned",
          html: bannedTemplate(user.name),
        });
      } catch (mailError) {
        console.error("Ban email failed:", mailError);
      }
    });
  }

  return true;
}

// Call after a blog was saved as "banned". Counts ONE strike per blog and bans
// the account at STRIKE_LIMIT. Returns { accountBanned }.
export async function applySpamStrike({ blogId, creatorId }) {
  // Atomic: the strike is only counted the first time for this blog
  const flagged = await Blog.updateOne(
    { _id: blogId, spamStrikeApplied: { $ne: true } },
    { $set: { spamStrikeApplied: true } }
  );

  if (!flagged.modifiedCount) return { accountBanned: false };

  const user = await User.findOneAndUpdate(
    { _id: creatorId },
    { $inc: { spamStrikes: 1 } },
    { new: true, strict: false }
  )
    .select("spamStrikes")
    .lean();

  // Also count blogs that are banned right now (covers blogs banned earlier,
  // for example by the migration, that never got a strike)
  const bannedNow = await Blog.countDocuments({ creator: creatorId, isBanned: true });
  const strikes = Math.max(user?.spamStrikes || 0, bannedNow);

  const accountBanned = strikes >= STRIKE_LIMIT ? await banUserForSpam(creatorId, strikes) : false;

  return { accountBanned };
}