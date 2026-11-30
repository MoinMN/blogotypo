"use server";

import Blog from "@models/blog";
import connectMongoDB from "@utils/database";
import PUBLIC_FILTER from "../publicBlogFilter";

export async function getTopCreatorBlogs({ blogLimit = 3 } = {}) {
  try {
    const limit = Number.parseInt(blogLimit, 10);

    if (!Number.isInteger(limit) || limit < 1) {
      return {
        success: false,
        msg: "Invalid blog limit!",
        data: [],
      };
    }

    await connectMongoDB();

    const blogs = await Blog.find(PUBLIC_FILTER)
      .populate({
        path: "creator",
        match: { top_creator: true },
        select: "top_creator",
      })
      .select("_id title thumbnail_image slug")
      .sort({ date: -1 })
      .limit(Math.min(limit, 50))
      .lean();

    const topCreatorBlogs = blogs.filter((blog) => blog.creator);

    return {
      success: true,
      data: JSON.parse(JSON.stringify(topCreatorBlogs)),
    };
  } catch (error) {
    console.error("Error while fetching top creator blogs:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
      data: [],
    };
  }
}