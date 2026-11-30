"use server";

import { after } from "next/server";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import mongoose from "mongoose";
import { sendMail } from "@lib/mail/sendMail";
import unbannedTemplate from "@utils/templates/unbannedUserTemplate";
import { verifyAdmin } from "../verifyAdmin";
import { banUser } from "./banUser";

// BULK BAN USERS
export async function bulkBan(ids, reason = "") {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

    const adminUser = auth.user;

    if (!adminUser?._id) {
      return { success: false, msg: "Unable to identify admin!" };
    }

    if (!Array.isArray(ids) || ids.length === 0) {
      return { success: false, msg: "No users selected!" };
    }

    const trimmedReason = String(reason).trim();

    if (!trimmedReason) {
      return { success: false, msg: "Ban reason is required!" };
    }

    if (trimmedReason.length > 500) {
      return {
        success: false,
        msg: "Ban reason cannot exceed 500 characters!",
      };
    }

    const validIds = [
      ...new Set(ids.filter((id) => mongoose.isValidObjectId(id))),
    ];

    if (validIds.length === 0) {
      return { success: false, msg: "No valid user IDs!" };
    }

    // Cannot ban admins or yourself.
    const users = await User.find({
      _id: { $in: validIds, $ne: adminUser._id },
      role: { $ne: "admin" },
    })
      .select("_id email name isBanned")
      .lean();

    if (users.length === 0) {
      return { success: false, msg: "No eligible users to ban!" };
    }

    // Notify only users who are not already banned.
    const toNotify = users
      .filter((user) => user.isBanned !== true && user.email)
      .map((user) => ({ email: user.email, name: user.name }));

    // Use the shared ban helper for every user.
    const results = await Promise.all(
      users.map((user) =>
        banUser(user._id.toString(), trimmedReason, adminUser._id.toString())
      )
    );

    const failed = results.filter((result) => !result.success);

    if (failed.length) {
      return {
        success: false,
        msg: "Some users could not be banned!",
      };
    }

    const bannedCount = results.filter(
      (result) => result.newlyBanned
    ).length;

    const restrictedBlogCount = results.reduce(
      (total, result) => total + (result.restrictedBlogCount || 0),
      0
    );

    return {
      success: true,
      msg: "Users banned successfully!",
      bannedCount,
      restrictedBlogCount,
      skippedCount: validIds.length - users.length,
      invalidCount: ids.length - validIds.length,
    };
  } catch (error) {
    console.error("Error in bulk ban users:", error);
    return { success: false, msg: "Internal Server Error!" };
  }
}

// BULK UNBAN USERS
export async function bulkUnban(ids) {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

    const adminUser = auth.user;

    if (!adminUser?._id) {
      return { success: false, msg: "Unable to identify admin!" };
    }

    if (!Array.isArray(ids) || ids.length === 0) {
      return { success: false, msg: "No users selected!" };
    }

    const validIds = [
      ...new Set(ids.filter((id) => mongoose.isValidObjectId(id))),
    ];

    if (validIds.length === 0) {
      return { success: false, msg: "No valid user IDs!" };
    }

    const users = await User.find({
      _id: { $in: validIds, $ne: adminUser._id },
      role: { $ne: "admin" },
    })
      .select("_id email name isBanned")
      .lean();

    if (users.length === 0) {
      return { success: false, msg: "No eligible users to unban!" };
    }

    const userIds = users.map((user) => user._id);

    const toNotify = users
      .filter((user) => user.isBanned === true && user.email)
      .map((user) => ({ email: user.email, name: user.name }));

    const userResult = await User.updateMany(
      { _id: { $in: userIds } },
      {
        $set: {
          isBanned: false,
          bannedAt: null,
          banReason: null,
          bannedBy: null,
        },
      },
      { strict: false }
    );

    const Blog = (await import("@models/blog")).default;

    const blogResult = await Blog.updateMany(
      { creator: { $in: userIds } },
      { $set: { creatorBanned: false } },
      { strict: false }
    );

    sendMailsAfterResponse(
      toNotify,
      "Your Blogotypo Account Has Been Restored",
      unbannedTemplate
    );

    return {
      success: true,
      msg: "Users unbanned successfully!",
      unbannedCount: userResult.modifiedCount,
      restoredBlogCount: blogResult.modifiedCount,
      skippedCount: validIds.length - users.length,
      invalidCount: ids.length - validIds.length,
    };
  } catch (error) {
    console.error("Error in bulk unban users:", error);
    return { success: false, msg: "Internal Server Error!" };
  }
}
