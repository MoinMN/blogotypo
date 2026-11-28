"use server";

import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import { getServerSession } from "next-auth";
import { isValidObjectId } from "mongoose";

export async function deleteReview(reviewId) {
  try {
    await connectMongoDB();

    if (!reviewId || !isValidObjectId(reviewId)) {
      return {
        success: false,
        msg: "Invalid Review ID!",
      };
    }

    const session = await getServerSession();

    if (!session?.user?.email) {
      return {
        success: false,
        msg: "Please login first!",
      };
    }

    const user = await User.findOne({
      email: session.user.email,
    }).select("_id role");

    if (!user) {
      return {
        success: false,
        msg: "User not found!",
      };
    }

    // Find the blog containing this review
    const blog = await Blog.findOne({
      "reviews._id": reviewId,
    });

    if (!blog) {
      return {
        success: false,
        msg: "Review not found!",
      };
    }

    const review = blog.reviews.id(reviewId);

    const isReviewAuthor =
      review.user.toString() === user._id.toString();

    const isBlogOwner =
      blog.creator.toString() === user._id.toString();

    const isAdmin = user.role === "admin";

    if (!isReviewAuthor && !isBlogOwner && !isAdmin) {
      return {
        success: false,
        msg: "Unauthorized Access!",
      };
    }

    blog.reviews.pull({ _id: reviewId });
    await blog.save();

    return {
      success: true,
      msg: "Review deleted successfully!",
    };
  } catch (error) {
    console.log("Error while deleting review:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
