"use server";

import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import { getServerSession } from "next-auth";

export async function getBlogBySlug(slug) {
  try {
    await connectMongoDB();

    if (!slug || typeof slug !== "string") {
      return {
        success: false,
        msg: "Invalid blog slug!",
      };
    }

    const blog = await Blog.findOne({ slug, creatorBanned: { $ne: true } })
      .populate("creator", "_id name image")
      .populate(
        "reviews.user",
        "_id name image top_creator"
      );

    if (!blog) {
      return {
        success: false,
        msg: "Blog not found!",
      };
    }

    // Track logged-in user's blog view
    const session = await getServerSession();

    if (session?.user?.email) {
      const user = await User.findOne({
        email: session.user.email,
      }).select("_id");

      if (
        user &&
        !blog.viewedBy.some((id) => id.equals(user._id))
      ) {
        blog.viewedBy.push(user._id);
        await blog.save();
      }
    }

    // Sort verified creators first
    if (blog.reviews) {
      blog.reviews.sort(
        (a, b) =>
          Number(b.user?.top_creator || false) -
          Number(a.user?.top_creator || false)
      );
    }

    return {
      success: true,
      data: JSON.parse(JSON.stringify(blog)),
    };
  } catch (error) {
    console.error("Error fetching blog:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
