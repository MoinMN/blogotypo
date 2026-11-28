"use server";

import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import { getServerSession } from "next-auth";

export async function getBlogs() {
  try {
    await connectMongoDB();

    // Verify session
    const session = await getServerSession();

    if (!session?.user?.email) {
      return {
        success: false,
        msg: "Please login first!",
      };
    }

    // Verify admin role from database
    const requestedUser = await User.findOne({
      email: session.user.email,
    }).select("role");

    if (!requestedUser || requestedUser.role !== "admin") {
      return {
        success: false,
        msg: "Unauthorized Access!",
      };
    }

    // Fetch blogs
    const blogs = await Blog.find()
      .populate({
        path: "creator",
        select: "_id name email bannedAt banReason bannedBy",
        populate: {
          path: "bannedBy",
          select: "_id name email",
        },
      })
      .select(
        "_id title thumbnail_image categories date viewedBy reviews slug creatorBanned"
      )
      .sort({ date: -1 })
      .lean();

    // Convert MongoDB values into serializable plain data
    const serializedBlogs = JSON.parse(JSON.stringify(blogs));

    return {
      success: true,
      data: serializedBlogs,
    };

  } catch (error) {
    console.error("Error while fetching blogs:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
