"use server";

import connectMongoDB from "@utils/database";
import { verifyAdmin } from "../verifyAdmin";
import { buildBlogQuery } from "./blogQuery";
import Blog from "@models/blog";

export async function getReviewBlogs(filters = {}) {
  try {
    await verifyAdmin();
    await connectMongoDB();

    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));

    const query = await buildBlogQuery({
      ...filters,
      moderationStatus: "reviewing",
    });

    const sortOptions = {
      newest: { date: -1 },
      oldest: { date: 1 },
      "spam-high": { spamScore: -1, date: -1 },
      "spam-low": { spamScore: 1, date: -1 },
    };

    const sort = sortOptions[filters.sort] || sortOptions.newest;

    const [blogs, total] = await Promise.all([
      Blog.find(query)
        .sort(sort)
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("creator", "username name email")
        .select("-content -reviews -viewedBy")
        .lean(),
      Blog.countDocuments(query),
    ]);

    return {
      success: true,
      blogs: JSON.parse(JSON.stringify(blogs)),
      total,
    };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      blogs: [],
      total: 0,
      msg: "Failed to fetch review blogs",
    };
  }
}
