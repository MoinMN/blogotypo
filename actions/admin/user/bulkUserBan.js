"use server";

import { after } from "next/server";
import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { sendMail } from "@lib/mail/sendMail";
import unbannedTemplate from "@utils/templates/unbannedUserTemplate";
import bannedTemplate from "@utils/templates/bannedUserTemplate";

// shared: verify the caller is an admin
async function getAdminUser() {
  const session = await getServerSession();

  if (!session?.user?.email) return null;

  const adminUser = await User.findOne({
    email: session.user.email,
  }).select("_id role");

  return adminUser?.role === "admin" ? adminUser : null;
}

// shared: send one mail to each user AFTER the response is sent.
// One by one so a big bulk action doesn't flood the mail server, and one
// failed mail never stops the others.
function sendMailsAfterResponse(recipients, subject, template) {
  if (!recipients.length) return;

  after(async () => {
    for (const { email, name } of recipients) {
      try {
        await sendMail({
          to: email,
          subject,
          html: template(name),
        });
      } catch (mailError) {
        console.error(`Mail "${subject}" failed for ${email}:`, mailError);
      }
    }
  });
}

// BULK BAN USERS
export async function bulkBan(ids, reason = "") {
  try {
    await connectMongoDB();

    const adminUser = await getAdminUser();

    if (!adminUser) {
      return { success: false, msg: "Unauthorized Access!" };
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

    // cannot ban admins or yourself
    const users = await User.find({
      _id: { $in: validIds, $ne: adminUser._id },
      role: { $ne: "admin" },
    })
      .select("_id email name isBanned")
      .lean();

    if (users.length === 0) {
      return { success: false, msg: "No eligible users to ban!" };
    }

    const userIds = users.map((user) => user._id);

    // only users who are not banned yet get the email
    const toNotify = users
      .filter((user) => user.isBanned !== true && user.email)
      .map((user) => ({ email: user.email, name: user.name }));

    const userResult = await User.updateMany(
      { _id: { $in: userIds } },
      {
        $set: {
          isBanned: true,
          bannedAt: new Date(),
          banReason: trimmedReason,
          bannedBy: adminUser._id,
        },
      },
      { strict: false }
    );

    // hide all blogs by these users
    const blogResult = await Blog.updateMany(
      { creator: { $in: userIds } },
      { $set: { creatorBanned: true } },
      { strict: false }
    );

    // email after the response is sent (admin doesn't wait)
    sendMailsAfterResponse(
      toNotify,
      "Your Blogotypo Account Has Been Banned",
      bannedTemplate
    );

    return {
      success: true,
      msg: "Users banned successfully!",
      bannedCount: userResult.modifiedCount,
      restrictedBlogCount: blogResult.modifiedCount,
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

    const adminUser = await getAdminUser();

    if (!adminUser) {
      return { success: false, msg: "Unauthorized Access!" };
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

    // only users who really were banned get the "restored" email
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

    // make their blogs visible again
    const blogResult = await Blog.updateMany(
      { creator: { $in: userIds } },
      { $set: { creatorBanned: false } },
      { strict: false }
    );

    // email after the response is sent (admin doesn't wait)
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