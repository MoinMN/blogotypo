
import User from "@models/user";
import Blog from "@models/blog";
import { verifyAdmin } from "../verifyAdmin";
import { after } from "next/server";
import { sendMail } from "@lib/mail/sendMail";
import bannedTemplate from "@utils/templates/bannedUserTemplate";

export async function banUser(userId, reason, adminId = null) {
  await verifyAdmin();

  const cleanReason = String(reason || "").trim().slice(0, 500);

  if (!cleanReason) {
    return { success: false, msg: "Ban reason is required!" };
  }

  const user = await User.findOneAndUpdate(
    {
      _id: userId,
      role: { $ne: "admin" },
      isBanned: { $ne: true },
    },
    {
      $set: {
        isBanned: true,
        bannedAt: new Date(),
        banReason: cleanReason,
        bannedBy: adminId,
      },
    },
    { new: true }
  ).select("_id email name");

  if (!user) {
    const exists = await User.exists({ _id: userId });

    return {
      success: !!exists,
      newlyBanned: false,
      msg: exists
        ? "User is already banned or is an admin."
        : "User not found!",
    };
  }

  // Hide all blogs belonging to this user.
  const blogResult = await Blog.updateMany(
    { creator: userId },
    { $set: { creatorBanned: true } }
  );

  // Send ban email after the response.
  if (user.email) {
    after(async () => {
      try {
        await sendMail({
          to: user.email,
          subject: "Your Blogotypo Account Has Been Banned",
          html: bannedTemplate(user.name),
        });
      } catch (error) {
        console.error("Ban notification email failed:", error);
      }
    });
  }

  return {
    success: true,
    newlyBanned: true,
    restrictedBlogCount: blogResult.modifiedCount,
  };
}
