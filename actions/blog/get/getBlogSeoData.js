"use server";

import { unstable_cache } from "next/cache";
import Blog from "@models/blog";
import connectMongoDB from "@utils/database";

const stripHtml = (html) =>
  html?.replace(/<[^>]*>/g, "").slice(0, 160) || "";

const getCachedBlogSeoData = unstable_cache(
  async (slug) => {
    await connectMongoDB();

    const blog = await Blog.findOne({ slug })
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