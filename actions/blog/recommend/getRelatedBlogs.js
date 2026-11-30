"use server";

import Blog from "@models/blog";
import connectMongoDB from "@utils/database";
import mongoose from "mongoose";
import PUBLIC_FILTER from "../publicBlogFilter";

export async function getRelatedBlogs({ blogId, blogLimit = 3 } = {}) {
  try {
    if (!blogId) {
      return {
        success: false,
        msg: "Blog Id not received!",
        data: [],
      };
    }

    if (!mongoose.isValidObjectId(blogId)) {
      return {
        success: false,
        msg: "Invalid Blog Id!",
        data: [],
      };
    }

    const limit = Number.parseInt(blogLimit, 10);

    if (!Number.isInteger(limit) || limit < 1) {
      return {
        success: false,
        msg: "Invalid blog limit!",
        data: [],
      };
    }

    await connectMongoDB();

    const blog = await Blog.findOne({
      _id: blogId,
      creatorBanned: { $ne: true },
    })
      .select("categories")
      .lean();

    if (!blog) {
      return {
        success: false,
        msg: "Blog not found!",
        data: [],
      };
    }

    if (!blog.categories?.length) {
      return {
        success: true,
        data: [],
      };
    }

    const relatedBlogs = await Blog.find({
      categories: { $in: blog.categories },
      _id: { $ne: blog._id },
      ...PUBLIC_FILTER
    })
      .select("_id title thumbnail_image date slug")
      .sort({ date: -1 })
      .limit(Math.min(limit, 50))
      .lean();

    return {
      success: true,
      data: JSON.parse(JSON.stringify(relatedBlogs)),
    };
  } catch (error) {
    console.error("Error while fetching related blogs:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
      data: [],
    };
  }
}