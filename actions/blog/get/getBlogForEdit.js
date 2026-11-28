"use server";

import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import { getServerSession } from "next-auth";
import { isValidObjectId } from "mongoose";

export async function getBlogForEdit(id) {
  try {
    await connectMongoDB();

    // Validate Blog ID
    if (!id || !isValidObjectId(id)) {
      return {
        success: false,
        msg: "Invalid Blog ID!",
      };
    }

    // Verify session
    const session = await getServerSession();

    if (!session?.user?.email) {
      return {
        success: false,
        msg: "Unauthorized!",
      };
    }

    // Find logged-in user
    const user = await User.findOne({
      email: session.user.email,
    }).select("_id");

    if (!user) {
      return {
        success: false,
        msg: "Unauthorized Access!",
      };
    }

    // Find blog
    const blog = await Blog.findOne({
      _id: id,
      creatorBanned: { $ne: true },
    }).lean();

    if (!blog || blog.creator.toString() !== user._id.toString()) {
      return {
        success: false,
        msg: "Unauthorized Access!",
      };
    }

    return {
      success: true,
      data: JSON.parse(JSON.stringify(blog)),
    };
  } catch (error) {
    console.log("Error while fetching blog for edit:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
