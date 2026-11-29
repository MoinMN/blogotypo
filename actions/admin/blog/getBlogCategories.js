"use server";

import Blog from "@models/blog";
import connectMongoDB from "@utils/database";
import { verifyAdmin } from "../verifyAdmin";

// Distinct categories, used to fill the category filter dropdown.
export async function getBlogCategories() {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

    const categories = await Blog.distinct("categories");

    return {
      success: true,
      data: categories
        .filter((c) => typeof c === "string" && c.trim())
        .sort((a, b) => a.localeCompare(b)),
    };
  } catch (error) {
    console.error("Error while fetching categories:", error);
    return { success: false, msg: "Internal Server Error!" };
  }
}