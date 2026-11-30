"use server";

import Blog from "@models/blog";
import connectMongoDB from "@utils/database";
import mongoose from "mongoose";
import PUBLIC_FILTER from "../publicBlogFilter";

export async function getTopRatedBlogs({
  blogId = null,
  blogLimit = 3,
} = {}) {
  try {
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
          msg: "Invalid Blog Id!",
          data: [],
        };
      }

      matchStage._id = {
        $ne: new mongoose.Types.ObjectId(blogId),
      };
    }

    await connectMongoDB();

    const topRatedBlogs = await Blog.aggregate([
      { $match: matchStage },
      {
        $project: {
          title: 1,
          thumbnail_image: 1,
          date: 1,
          slug: 1,
          averageRating: {
            $avg: "$reviews.rating",
          },
        },
      },
      { $sort: { averageRating: -1 } },
      { $limit: safeLimit },
    ]);

    return {
      success: true,
      data: JSON.parse(JSON.stringify(topRatedBlogs)),
    };
  } catch (error) {
    console.error("Error while fetching top-rated blogs:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
      data: [],
    };
  }
}