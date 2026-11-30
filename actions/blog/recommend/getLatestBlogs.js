"use server";

import Blog from "@models/blog";
import connectMongoDB from "@utils/database";
import mongoose from "mongoose";
import PUBLIC_FILTER from "../publicBlogFilter";

export async function getLatestBlogs({ blogId = null, blogLimit = 3 } = {}) {
  try {
    await connectMongoDB();

    const limit = Number.parseInt(blogLimit, 10);

    if (!Number.isInteger(limit) || limit < 1) {
      return {
        success: false,
        msg: "Invalid blog limit!",
        data: [],
      };
    }

    const safeLimit = Math.min(limit, 50);

    const query = { ...PUBLIC_FILTER };

    if (blogId) {
      if (!mongoose.isValidObjectId(blogId)) {
        return {
          success: false,
          msg: "Invalid blog ID!",
          data: [],
        };
      }

      query._id = { $ne: blogId };
    }

    const latestBlogs = await Blog.find(query)
      .select("_id title thumbnail_image date slug")
      .sort({ date: -1 })
      .limit(safeLimit)
      .lean();

    return {
      success: true,
      data: JSON.parse(JSON.stringify(latestBlogs)),
    };
  } catch (error) {
    console.error("Error while fetching latest blogs:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
      data: [],
    };
  }
}