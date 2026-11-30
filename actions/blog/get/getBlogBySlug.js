
"use server";

import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import { getServerSession } from "next-auth";
import PUBLIC_FILTER from "../publicBlogFilter";

export async function getBlogBySlug(slug) {
  try {
    await connectMongoDB();

    if (!slug || typeof slug !== "string") {
      return {
        success: false,
        msg: "Invalid blog slug!",
      };
    }

    const session = await getServerSession();

    let isAdmin = false;

    if (session?.user?.email) {
      const user = await User.findOne({
        email: session.user.email,
      }).select("_id role");

      isAdmin = user?.role === "admin";
    }

    const query = isAdmin
      ? { slug }
      : { slug, ...PUBLIC_FILTER };

    const blog = await Blog.findOne(query)
      .populate("creator", "_id name image")
      .populate("reviews.user", "_id name image top_creator");

    if (!blog) {
      return {
        success: false,
        msg: "Blog not found!",
      };
    }

    // Track logged-in user's blog view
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

    // Spam internals are never sent to the client
    const data = JSON.parse(JSON.stringify(blog));

    delete data.spamScore;
    delete data.spamReasons;
    delete data.spamDetectedAt;
    delete data.spamStrikeApplied;

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error("Error fetching blog:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
