"use server";

import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import { getServerSession } from "next-auth";
import { isValidObjectId } from "mongoose";

// Spam internals are never sent to the client
const SPAM_FIELDS = ["spamScore", "spamReasons", "spamDetectedAt", "spamStrikeApplied"];

export async function getBlogForEdit(id) {
  try {
    await connectMongoDB();

    // Validate Blog ID
    if (!id || !isValidObjectId(id)) {
      return {
        success: false,
        msg: "Invalid Blog ID!",
      };
    }

    // Verify session
    const session = await getServerSession();

    if (!session?.user?.email) {
      return {
        success: false,
        msg: "Unauthorized!",
      };
    }

    // Find logged-in user
    const user = await User.findOne({
      email: session.user.email,
    }).select("_id");

    if (!user) {
      return {
        success: false,
        msg: "Unauthorized Access!",
      };
    }

    // Find blog (owner check first, so other users learn nothing about it)
    const blog = await Blog.findById(id).lean();

    if (!blog || blog.creator.toString() !== user._id.toString()) {
      return {
        success: false,
        msg: "Unauthorized Access!",
      };
    }

    // Banned blogs (or blogs of a banned account) can't be edited
    if (
      blog.creatorBanned === true ||
      blog.isBanned === true ||
      blog.moderationStatus === "banned"
    ) {
      return {
        success: false,
        msg: "This blog is banned and can't be edited!",
      };
    }

    // Published and "reviewing" blogs can be edited
    // (a reviewing blog is hidden from the public, but the owner may fix it)
    SPAM_FIELDS.forEach((field) => delete blog[field]);

    return {
      success: true,
      isReviewing: blog.moderationStatus === "reviewing",
      data: JSON.parse(JSON.stringify(blog)),
    };
  } catch (error) {
    console.log("Error while fetching blog for edit:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}