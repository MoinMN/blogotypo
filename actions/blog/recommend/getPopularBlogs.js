"use server";

import "@models/user";
import Blog from "@models/blog";
import connectMongoDB from "@utils/database";
import mongoose from "mongoose";
import PUBLIC_FILTER from "../publicBlogFilter";

export async function getPopularBlogs({ blogId = null, blogLimit = 3 } = {}) {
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

    const matchStage = { ...PUBLIC_FILTER };

    if (blogId) {
      if (!mongoose.isValidObjectId(blogId)) {
        return {
          success: false,
          msg: "Invalid blog ID!",
          data: [],
        };
      }

      matchStage._id = { $ne: new mongoose.Types.ObjectId(blogId) };
    }

    const popularBlogs = await Blog.aggregate([
      { $match: matchStage },
      {
        $addFields: {
          viewsCount: {
            $size: { $ifNull: ["$viewedBy", []] },
          },
        },
      },
      { $sort: { viewsCount: -1, date: -1 } },
      { $limit: safeLimit },
      {
        $project: {
          _id: 1,
          title: 1,
          thumbnail_image: 1,
          date: 1,
          slug: 1,
        },
      },
    ]);

    return {
      success: true,
      data: JSON.parse(JSON.stringify(popularBlogs)),
    };
  } catch (error) {
    console.error("Error while fetching popular blogs:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
      data: [],
    };
  }
}