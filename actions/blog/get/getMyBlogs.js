"use server";

import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import { getServerSession } from "next-auth";

const MAX_LIMIT = 50;

/**
 * Returns ONLY the requested page of the logged-in user's blogs
 * (banned blogs included, flagged with isBanned).
 *
 * Returns: { success, blogs, total, totalPages, page, limit }
 *  - `page` is the page actually served. If the requested page is beyond the
 *    last page (e.g. after deleting the last blog of the last page) the last
 *    page is served instead, so the UI never ends up on an empty page.
 */
export async function getMyBlogs({ page = 1, limit = 10 } = {}) {
  const empty = { blogs: [], total: 0, totalBlogs: 0, totalPages: 0 };

  try {
    const session = await getServerSession();

    if (!session?.user?.email) {
      return { success: false, msg: "Please login first!", ...empty };
    }

    const pageLimit = Math.min(MAX_LIMIT, Math.max(1, parseInt(limit, 10) || 10));

    await connectMongoDB();

    const user = await User.findOne({ email: session.user.email }).select("_id").lean();

    if (!user) {
      return { success: false, msg: "User not found!", ...empty };
    }

    const filter = { creator: user._id };

    // Cheap count first, so the page number can be clamped
    const total = await Blog.countDocuments(filter);
    const totalPages = Math.ceil(total / pageLimit);

    if (total === 0) {
      return { success: true, ...empty, page: 1, limit: pageLimit };
    }

    const currentPage = Math.min(Math.max(1, parseInt(page, 10) || 1), totalPages);

    // Project to tiny documents BEFORE sorting so the sort never holds full
    const blogs = await Blog.aggregate([
      { $match: filter },
      {
        $project: {
          _id: 1,
          title: 1,
          content: { $substrCP: ["$content", 0, 250] },
          thumbnail_image: 1,
          date: 1,
          slug: 1,
          creator: 1,
          // Moderation fields
          moderationStatus: {
            $ifNull: ["$moderationStatus", "published"],
          },

          spamScore: {
            $ifNull: ["$spamScore", 0],
          },

          spamReasons: {
            $ifNull: ["$spamReasons", []],
          },

          banReason: 1,
          spamDetectedAt: 1,

          creatorBanned: {
            $eq: ["$creatorBanned", true],
          },

          // Individual blog ban OR creator account ban
          isBanned: {
            $or: [
              { $eq: ["$isBanned", true] },
              { $eq: ["$creatorBanned", true] },
            ],
          },
        },
      },
      { $sort: { date: -1, _id: -1 } },
      { $skip: (currentPage - 1) * pageLimit },
      { $limit: pageLimit },
    ]).option({ allowDiskUse: true });

    return {
      success: true,
      blogs: JSON.parse(JSON.stringify(blogs)),
      total,
      totalBlogs: total, // old name, kept so nothing else breaks
      totalPages,
      page: currentPage,
      limit: pageLimit,
    };
  } catch (error) {
    console.error("Error fetching my blogs:", error);

    return { success: false, msg: "Internal Server Error!", ...empty };
  }
}