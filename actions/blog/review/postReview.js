"use server";

import { sendMail } from "@lib/mail/sendMail";
import { after } from "next/server";
import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import newReviewTemplate from "@utils/templates/newReviewTemplate";
import { getServerSession } from "next-auth";
import { isValidObjectId } from "mongoose";

export async function postReview({ blogId, review, star }) {
  try {
    await connectMongoDB();

    // Validate input
    if (!blogId || !isValidObjectId(blogId)) {
      return {
        success: false,
        msg: "Invalid Blog ID!",
      };
    }

    if (
      typeof review !== "string" ||
      !review.trim() ||
      typeof star !== "number" ||
      !Number.isInteger(star) ||
      star < 1 ||
      star > 5
    ) {
      return {
        success: false,
        msg: "Please provide a valid review and rating!",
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

    // Find reviewer
    const user = await User.findOne({
      email: session.user.email,
    });

    if (!user) {
      return {
        success: false,
        msg: "User not found!",
      };
    }

    // Find blog
    const blog = await Blog.findById(blogId);

    if (!blog) {
      return {
        success: false,
        msg: "Blog not found!",
      };
    }

    // Add review
    blog.reviews.push({
      user: user._id,
      review: review.trim(),
      rating: star,
    });

    await blog.save();

    // Fetch latest review with populated user details
    const updatedBlog = await Blog.findById(blogId)
      .populate({
        path: "creator",
        model: "User",
        select: "_id name image email",
      })
      .populate({
        path: "reviews.user",
        model: "User",
        select: "_id name image top_creator",
      });

    const latestReview =
      updatedBlog.reviews[updatedBlog.reviews.length - 1];

    // Send notification email separately.
    // Email failure should not undo a successfully saved review.
    after(async () => {
      if (updatedBlog.creator?.email) {
        try {
          await sendMail({
            to: updatedBlog.creator.email,
            subject: `💬 New Review on "${blog.title}" - Blogotypo`,
            html: newReviewTemplate(
              updatedBlog.creator.name,
              user.name,
              blog.title,
              review.trim(),
              star,
              blog.slug
            ),
          });
        } catch (emailError) {
          console.error("Error sending review notification:", emailError);
        }
      }
    });

    return {
      success: true,
      review: JSON.parse(JSON.stringify(latestReview)),
      msg: "Comment added successfully!",
    };
  } catch (error) {
    console.log("Error while posting review:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
