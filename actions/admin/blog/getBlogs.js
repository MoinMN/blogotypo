"use server";

import Blog from "@models/blog";
import connectMongoDB from "@utils/database";
import { verifyAdmin } from "../verifyAdmin";
import { buildBlogQuery, getBlogSortDirection } from "./blogQuery";

const MAX_LIMIT = 100;

export async function getBlogs(params = {}) {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

    const page = Math.max(1, parseInt(params.page) || 1);
    const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(params.limit) || 10));
    const dir = getBlogSortDirection(params.sort);
    const query = await buildBlogQuery(params);

    const [blogs, total] = await Promise.all([
      // Aggregation so views/reviews are counted inside MongoDB instead of
      // sending the whole viewedBy / reviews arrays to the browser.
      Blog.aggregate([
        { $match: query },
        { $sort: { date: dir, _id: dir } },
        { $skip: (page - 1) * limit },
        { $limit: limit },
        {
          $project: {
            title: 1,
            thumbnail_image: 1,
            categories: 1,
            date: 1,
            slug: 1,
            creator: 1,
            creatorBanned: 1,
            isBanned: 1,
            moderationStatus: 1,
            viewsCount: { $size: { $ifNull: ["$viewedBy", []] } },
            reviewsCount: { $size: { $ifNull: ["$reviews", []] } },
          },
        },
      ]),
      Blog.countDocuments(query),
    ]);

    const populated = await Blog.populate(blogs, {
      path: "creator",
      select: "_id name email bannedAt banReason bannedBy",
      populate: { path: "bannedBy", select: "_id name email" },
    });

    return {
      success: true,
      data: JSON.parse(JSON.stringify(populated)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  } catch (error) {
    console.error("Error while fetching blogs:", error);
    return { success: false, msg: "Internal Server Error!" };
  }
}