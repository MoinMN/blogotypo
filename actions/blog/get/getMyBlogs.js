"use server";

import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import { getServerSession } from "next-auth";

export async function getMyBlogs({ page = 1, limit = 10 } = {}) {
  try {
    const session = await getServerSession();

    if (!session?.user?.email) {
      return { success: false, msg: "Please login first!", blogs: [] };
    }

    const currentPage = Math.max(1, Number(page) || 1);
    const pageLimit = Math.min(50, Math.max(1, Number(limit) || 10));

    await connectMongoDB();

    const user = await User.findOne({
      email: session.user.email,
    }).select("_id");

    if (!user) {
      return { success: false, msg: "User not found!", blogs: [] };
    }

    const filter = { creator: user._id };

    const [blogs, totalBlogs] = await Promise.all([
      Blog.find(filter)
        .select("_id title thumbnail_image date slug creator")
        .sort({ date: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit)
        .lean(),

      Blog.countDocuments(filter),
    ]);

    return {
      success: true,
      blogs: JSON.parse(JSON.stringify(blogs)),
      totalBlogs,
      totalPages: Math.ceil(totalBlogs / pageLimit),
      currentPage,
    };
  } catch (error) {
    console.error("Error fetching my blogs:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
      blogs: [],
    };
  }
}