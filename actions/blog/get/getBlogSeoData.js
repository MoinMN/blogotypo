"use server";

import { unstable_cache } from "next/cache";
import Blog from "@models/blog";
import connectMongoDB from "@utils/database";

// Public blogs only: published, blog not banned, creator not banned.
const PUBLIC_FILTER = {
  moderationStatus: "published",
  isBanned: { $ne: true },
  creatorBanned: { $ne: true },
};

const stripHtml = (html) =>
  html?.replace(/<[^>]*>/g, "").slice(0, 160) || "";

const getCachedBlogSeoData = unstable_cache(
  async (slug) => {
    await connectMongoDB();

    const blog = await Blog.findOne({ slug, ...PUBLIC_FILTER })
      .select("title content thumbnail_image")
      .lean();

    if (!blog) return null;

    return {
      title: blog.title,
      description: stripHtml(blog.content),
      thumbnail_image: blog.thumbnail_image,
    };
  },
  ["blog-seo-data"],
  { revalidate: 60 }
);

export async function getBlogSeoData(slug) {
  if (typeof slug !== "string" || !slug.trim()) {
    return null;
  }

  return getCachedBlogSeoData(slug.trim());
}