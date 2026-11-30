import { verifyAdmin } from "../verifyAdmin";
import Blog from "@models/blog";
import User from "@models/user";
import { banUser } from "../user/banUser";

export async function banBlog(blogId, reason) {
  await verifyAdmin();

  const cleanReason = String(reason || "").trim().slice(0, 500);

  if (!cleanReason) {
    return { success: false, msg: "Ban reason is required." };
  }

  // Only newly banned blogs can receive a strike.
  const blog = await Blog.findOneAndUpdate(
    {
      _id: blogId,
      moderationStatus: "reviewing",
      spamStrikeApplied: { $ne: true },
    },
    {
      $set: {
        moderationStatus: "banned",
        isBanned: true,
        banReason: cleanReason,
        spamStrikeApplied: true,
      },
    },
    { new: true }
  );

  if (!blog) {
    return {
      success: true,
      newlyBanned: false,
      userBanned: false,
    };
  }

  // Increment creator's spam strikes.
  const user = await User.findByIdAndUpdate(
    blog.creator,
    { $inc: { spamStrikes: 1 } },
    { new: true }
  ).select("spamStrikes isBanned");

  let userBanned = false;

  // Automatically ban the creator at 3 strikes.
  if (user && user.spamStrikes >= 3 && !user.isBanned) {
    const result = await banUser(
      blog.creator.toString(),
      "Account banned after reaching 3 spam strikes",
      null
    );

    userBanned = result.success && result.newlyBanned;
  }

  return {
    success: true,
    newlyBanned: true,
    userBanned,
    spamStrikes: user?.spamStrikes ?? null,
  };
}
