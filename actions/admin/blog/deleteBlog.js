"use server";

import Blog from "@models/blog";
import User from "@models/user";
import cloudinary from "@utils/cloudinary";
import connectMongoDB from "@utils/database";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";

export async function deleteBlog(blogId) {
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

    // Verify admin role
    const requestedUser = await User.findOne({
      email: session.user.email,
    }).select("role");

    if (!requestedUser || requestedUser.role !== "admin") {
      return {
        success: false,
        msg: "Unauthorized Access!",
      };
    }

    // Validate blog ID
    if (!blogId || !mongoose.isValidObjectId(blogId)) {
      return {
        success: false,
        msg: "Invalid Blog Id!",
      };
    }

    const blog = await Blog.findById(blogId);

    if (!blog) {
      return {
        success: false,
        msg: "Blog not found!",
      };
    }

    // Delete thumbnail from Cloudinary
    if (blog.thumbnail_image) {
      try {
        const publicId = blog.thumbnail_image
          .split("/")
          .pop()
          .split(".")[0];

        await cloudinary.v2.uploader.destroy(publicId);
      } catch (error) {
        console.error(
          "Error deleting blog thumbnail from Cloudinary:",
          error
        );
      }
    }

    // Delete blog
    await Blog.findByIdAndDelete(blogId);

    return {
      success: true,
      msg: "Blog Deleted Successfully!",
    };

  } catch (error) {
    console.error("Error while deleting blog:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
