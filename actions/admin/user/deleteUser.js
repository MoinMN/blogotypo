"use server";

import Blog from "@models/blog";
import User from "@models/user";
import cloudinary from "@utils/cloudinary";
import connectMongoDB from "@utils/database";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";

export async function deleteUser(userId) {
  try {
    await connectMongoDB();

    // Verify session
    const session = await getServerSession();

    if (!session?.user?.email) {
      return {
        success: false,
        msg: "Unauthorized Access!",
      };
    }

    // Verify admin role
    const requestedUser = await User.findOne({
      email: session.user.email,
    }).select("role");

    if (requestedUser?.role !== "admin") {
      return {
        success: false,
        msg: "Unauthorized Access!",
      };
    }

    // Validate user ID
    if (!userId || !mongoose.isValidObjectId(userId)) {
      return {
        success: false,
        msg: "Invalid User Id!",
      };
    }

    const user = await User.findById(userId);

    if (!user) {
      return {
        success: false,
        msg: "User not found!",
      };
    }

    // Prevent admin from deleting their own account
    if (user.email === session.user.email) {
      return {
        success: false,
        msg: "You cannot delete your own account!",
      };
    }

    // Default profile image
    const defaultProfileImage =
      process.env.NEXT_PUBLIC_NEXTAUTH_URL +
      "/profiles/default/default_avatar.jpg";

    // Delete profile image from Cloudinary
    if (user.image && user.image !== defaultProfileImage) {
      try {
        const publicId = user.image
          .split("/")
          .pop()
          .split(".")[0];

        await cloudinary.v2.uploader.destroy(publicId);
      } catch (error) {
        console.error(
          "Error deleting user profile image from Cloudinary:",
          error
        );
      }
    }

    // Delete user's blogs
    await Blog.deleteMany({ creator: userId });

    // Delete user
    await User.findByIdAndDelete(userId);

    return {
      success: true,
      msg: "User Deleted Successfully!",
    };
  } catch (error) {
    console.log("Error while deleting user:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
