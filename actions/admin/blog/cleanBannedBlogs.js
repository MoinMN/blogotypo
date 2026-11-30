"use server";

import Blog from "@models/blog";
import connectMongoDB from "@utils/database";
import cloudinary from "@utils/cloudinary";
import { verifyAdmin } from "../verifyAdmin";
import { updateModerationStats } from "@lib/spam/updateModerationStats";

function getCloudinaryPublicId(imageUrl = "") {
  try {
    const url = new URL(imageUrl);

    if (!url.hostname.includes("cloudinary.com")) return null;

    const parts = url.pathname.split("/upload/");
    if (parts.length !== 2) return null;

    const path = parts[1].split("/");
    const versionIndex = path.findIndex((part) => /^v\d+$/.test(part));

    if (versionIndex === -1) return null;

    const publicId = path
      .slice(versionIndex + 1)
      .join("/")
      .replace(/\.[^/.]+$/, "");

    return publicId || null;
  } catch {
    return null;
  }
}

export async function getBannedBlogsCount() {
  try {
    const auth = await verifyAdmin();
    if (!auth?.success) return { success: false, count: 0 };

    await connectMongoDB();

    const count = await Blog.countDocuments({
      $or: [{ moderationStatus: "banned" }, { isBanned: true }],
    });

    return { success: true, count };
  } catch (error) {
    console.error("Banned blog count error:", error);
    return { success: false, count: 0 };
  }
}

export async function cleanBannedBlogs() {
  try {
    const auth = await verifyAdmin();

    if (!auth?.success) {
      return { success: false, msg: "Unauthorized access." };
    }

    await connectMongoDB();

    const BATCH_SIZE = 300;

    // Fetch only 300 banned blogs per request
    const bannedBlogs = await Blog.find({
      $or: [{ moderationStatus: "banned" }, { isBanned: true }],
    })
      .select("_id thumbnail_image")
      .sort({ _id: 1 })
      .limit(BATCH_SIZE)
      .lean();

    if (!bannedBlogs.length) {
      return {
        success: true,
        deletedBlogs: 0,
        deletedImages: 0,
        failedBlogs: 0,
        failedImages: 0,
        remaining: 0,
        hasMore: false,
        msg: "No banned blogs remaining.",
      };
    }

    let deletedBlogs = 0;
    let deletedImages = 0;
    let failedBlogs = 0;
    let failedImages = 0;

    for (const blog of bannedBlogs) {
      try {
        const publicId = getCloudinaryPublicId(blog.thumbnail_image);

        if (publicId) {
          try {
            const result = await cloudinary.uploader.destroy(publicId, {
              resource_type: "image",
            });

            if (result.result === "ok") {
              deletedImages++;
            } else if (result.result !== "not found") {
              failedImages++;
              failedBlogs++;
              continue;
            }
          } catch (error) {
            console.error(
              `Cloudinary deletion failed for blog ${blog._id}:`,
              error
            );

            failedImages++;
            failedBlogs++;
            continue;
          }
        }

        const result = await Blog.deleteOne({ _id: blog._id });

        if (result.deletedCount === 1) {
          deletedBlogs++;
        } else {
          failedBlogs++;
        }
      } catch (error) {
        console.error(`Failed to clean blog ${blog._id}:`, error);
        failedBlogs++;
      }
    }

    if (deletedBlogs > 0) {
      try {
        await updateModerationStats({
          totalBlogsDeleted: deletedBlogs,
        });
      } catch (error) {
        console.error("Moderation stats update failed:", error);
      }
    }

    // Check whether any banned blogs remain
    const remaining = await Blog.countDocuments({
      $or: [{ moderationStatus: "banned" }, { isBanned: true }],
    });

    return {
      success: true,
      deletedBlogs,
      deletedImages,
      failedBlogs,
      failedImages,
      remaining,
      hasMore: remaining > 0,
      msg: `${deletedBlogs} banned blog(s) deleted in this batch.`,
    };
  } catch (error) {
    console.error("Clean banned blogs error:", error);

    return {
      success: false,
      msg: "Unable to clean banned blogs. Please try again.",
    };
  }
}