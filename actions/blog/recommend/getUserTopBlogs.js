"use server";

import Blog from "@models/blog";
import connectMongoDB from "@utils/database";
import mongoose from "mongoose";
import PUBLIC_FILTER from "../publicBlogFilter";

export async function getUserTopBlogs({
  userId,
  blogId = null,
  blogLimit = 3,
} = {}) {
  try {
    if (!userId) {
      return {
        success: false,
        msg: "User Id not received!",
        data: [],
      };
    }

    if (!mongoose.isValidObjectId(userId)) {
      return {
        success: false,
        msg: "Invalid User Id!",
        data: [],
      };
    }

    if (blogId && !mongoose.isValidObjectId(blogId)) {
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

    const matchStage = {
      creator: new mongoose.Types.ObjectId(userId),
      ...PUBLIC_FILTER
    };

    if (blogId) {
      matchStage._id = {
        $ne: new mongoose.Types.ObjectId(blogId),
      };
    }

    const userTopBlogs = await Blog.aggregate([
      { $match: matchStage },
      {
        $addFields: {
          viewsCount: {
            $size: {
              $ifNull: ["$viewedBy", []],
            },
          },
        },
      },
      {
        $sort: {
          viewsCount: -1,
          date: -1,
        },
      },
      { $limit: Math.min(limit, 50) },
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
      data: JSON.parse(JSON.stringify(userTopBlogs)),
    };
  } catch (error) {
    console.error("Error while fetching user's top blogs:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
      data: [],
    };
  }
}