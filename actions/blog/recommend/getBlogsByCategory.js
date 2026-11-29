"use server";

import Blog from "@models/blog";
import connectMongoDB from "@utils/database";

export async function getBlogsByCategory({
  blogLimit = 3,
  blogCategoryLimit = 5,
} = {}) {
  try {
    // Validate and limit requested values
    const safeBlogLimit = Math.min(
      Math.max(parseInt(blogLimit, 10) || 3, 1),
      50
    );

    const safeCategoryLimit = Math.min(
      Math.max(parseInt(blogCategoryLimit, 10) || 5, 1),
      50
    );

    await connectMongoDB();

    const blogsByCategory = await Blog.aggregate([
      {
        $match: {
          creatorBanned: { $ne: true },
        },
      },
      {
        $addFields: {
          viewsCount: {
            $size: { $ifNull: ["$viewedBy", []] },
          },
          likesCount: {
            $size: {
              $filter: {
                input: { $ifNull: ["$reviews", []] },
                as: "review",
                cond: { $gt: ["$$review.rating", 0] },
              },
            },
          },
        },
      },

      { $unwind: "$categories" },

      {
        $group: {
          _id: "$categories",
          blogIds: { $addToSet: "$_id" },
          score: {
            $sum: {
              $add: ["$viewsCount", "$likesCount"],
            },
          },
        },
      },

      { $sort: { score: -1 } },

      { $limit: safeCategoryLimit },

      {
        $lookup: {
          from: "blogs",
          localField: "blogIds",
          foreignField: "_id",
          as: "blogs",
        },
      },

      {
        $addFields: {
          blogs: {
            $slice: ["$blogs", safeBlogLimit],
          },
        },
      },

      {
        $project: {
          _id: 0,
          category: "$_id",
          blogs: {
            _id: 1,
            title: 1,
            thumbnail_image: 1,
            slug: 1,
          },
        },
      },
    ]);

    console.log(blogsByCategory);

    return {
      success: true,
      data: JSON.parse(JSON.stringify(blogsByCategory)),
    };
  } catch (error) {
    console.error("Error while fetching category blogs:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
      data: [],
    };
  }
}
