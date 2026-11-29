"use server";

import Blog from "@models/blog";
import connectMongoDB from "@utils/database";
import { verifyAdmin } from "../verifyAdmin";
import { buildBlogQuery } from "./blogQuery";

const EXPORT_CAP = 3000;

// Used only by the Excel / PDF export buttons. Returns every blog matching
// the current filters in the ORIGINAL shape (with viewedBy / reviews arrays)
// so your existing export helpers keep working unchanged.
export async function getBlogsForExport(params = {}) {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

    const dir = getBlogSortDirection(params.sort);
    const query = await buildBlogQuery(params);

    const blogs = await Blog.find(query)
      .populate({
        path: "creator",
        select: "_id name email bannedAt banReason bannedBy",
        populate: { path: "bannedBy", select: "_id name email" },
      })
      .select(
        "_id title thumbnail_image categories date viewedBy reviews slug creatorBanned"
      )
      .sort({ date: dir, _id: dir })
      .limit(EXPORT_CAP)
      .lean();

    return { success: true, data: JSON.parse(JSON.stringify(blogs)) };
  } catch (error) {
    console.error("Error while exporting blogs:", error);
    return { success: false, msg: "Internal Server Error!" };
  }
}