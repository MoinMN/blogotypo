"use server";

import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";

// Escape special regex characters
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function searchBlogs({
  text = "",
  from = "all",
  blogLimit = "no-limit",
} = {}) {
  try {
    await connectMongoDB();

    const search = typeof text === "string" ? text.trim() : "";

    const allowedSearchTypes = [
      "all",
      "title",
      "content",
      "category",
      "author",
    ];

    if (!allowedSearchTypes.includes(from)) {
      return {
        success: false,
        data: [],
        msg: "Invalid search type!",
      };
    }

    const regex = new RegExp(escapeRegex(search), "i");

    let query = {};

    if (search) {
      if (from === "title") {
        query.title = regex;
      } else if (from === "content") {
        query.content = regex;
      } else if (from === "category") {
        query.categories = regex;
      } else if (from === "author") {
        const users = await User.find({
          name: regex,
        }).select("_id").lean();

        const userIds = users.map((user) => user._id);

        query.creator = { $in: userIds };
      } else if (from === "all") {
        const users = await User.find({
          name: regex,
        }).select("_id").lean();

        const userIds = users.map((user) => user._id);

        query = {
          $and: [
            { creatorBanned: { $ne: true } },
            {
              $or: [
                { title: regex },
                { content: regex },
                { categories: regex },
                { creator: { $in: userIds } },
              ],
            },
          ],
        };
      }
    }

    let blogsQuery = Blog.find(query)
      .populate("creator", "name")
      .sort({ date: -1 });

    // Apply optional blog limit
    if (blogLimit !== "no-limit") {
      const limit = Number(blogLimit);

      if (
        !Number.isInteger(limit) ||
        limit < 1
      ) {
        return {
          success: false,
          data: [],
          msg: "Invalid blog limit!",
        };
      }

      blogsQuery = blogsQuery.limit(Math.min(limit, 100));
    }

    const blogs = await blogsQuery.lean();

    return {
      success: true,
      data: JSON.parse(JSON.stringify(blogs)),
      msg: blogs.length === 0 ? "No Blog Found!" : "",
    };
  } catch (error) {
    console.log("Error while fetching blogs:", error);

    return {
      success: false,
      data: [],
      msg: "Internal Server Error!",
    };
  }
}
