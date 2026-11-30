
"use server";

import Blog from "@models/blog";
import { verifyAdmin } from "../verifyAdmin";
import connectMongoDB from "@utils/database";
import { banBlog } from "./banBlog";
import { updateModerationStats } from "@lib/spam/updateModerationStats";

export async function moderateBlogs({ ids = [], action, reason = "" }) {
  try {
    await verifyAdmin();

    if (!Array.isArray(ids) || !ids.length) {
      return { success: false, msg: "No blogs selected!" };
    }

    if (ids.length > 200) {
      return {
        success: false,
        msg: "Too many blogs selected (max 200).",
      };
    }

    if (!["publish", "ban"].includes(action)) {
      return { success: false, msg: "Invalid action!" };
    }

    const cleanReason = String(reason).trim().slice(0, 500);

    if (action === "ban" && !cleanReason) {
      return {
        success: false,
        msg: "Please provide a ban reason!",
      };
    }

    await connectMongoDB();

    // Publish selected blogs.
    if (action === "publish") {
      const res = await Blog.updateMany(
        {
          _id: { $in: ids },
          moderationStatus: "reviewing",
        },
        {
          $set: {
            moderationStatus: "published",
            isBanned: false,
            banReason: null,
          },
        }
      );

      const done = res.modifiedCount;

      if (done > 0) {
        await updateModerationStats({
          totalBlogsPublishedAfterReview: done,
        });
      }

      return {
        success: true,
        modified: done,
        msg: `${done} blog${done === 1 ? "" : "s"} published.`,
      };
    }

    // Ban selected blogs using the shared banBlog helper.
    const results = await Promise.all(
      ids.map((id) => banBlog(id, cleanReason))
    );

    const newlyBanned = results.filter(
      (result) => result.success && result.newlyBanned
    ).length;

    const usersBanned = results.filter(
      (result) => result.success && result.userBanned
    ).length;

    // Update lifetime moderation statistics.
    if (newlyBanned > 0 || usersBanned > 0) {
      await updateModerationStats({
        totalBlogsBanned: newlyBanned,
        totalUsersBanned: usersBanned,
      });
    }

    return {
      success: true,
      modified: newlyBanned,
      usersBanned,
      msg: `${newlyBanned} blog${newlyBanned === 1 ? "" : "s"} banned${usersBanned
        ? ` and ${usersBanned} user account${usersBanned === 1 ? "" : "s"} banned`
        : ""
        }.`,
    };
  } catch (error) {
    console.error("Moderate blogs error:", error);

    return {
      success: false,
      msg: "Failed to update blogs!",
    };
  }
}
