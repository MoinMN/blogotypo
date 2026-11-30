"use server";

import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";

const MAX_LIMIT = 50;
const IST_OFFSET = 5.5 * 60 * 60 * 1000;

// Public blogs only: published, blog not banned, creator not banned.
const PUBLIC_FILTER = {
  moderationStatus: "published",
  isBanned: { $ne: true },
  creatorBanned: { $ne: true },
};

// Heavy fields not sent to the client. viewsCount / reviewsCount / avgRating
// are returned instead. Edit this if BlogCard needs any of them.
const EXCLUDE_FIELDS = { reviews: 0, viewedBy: 0 };

// `content` is replaced by a short plain-text excerpt (see withExcerpt)
const EXCERPT_LENGTH = 300;

const toPlainText = (html = "") =>
  html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();

// Runs on the current page only (<= limit blogs): strips HTML, keeps the
// start of the text and works out the reading time from the FULL content.
const withExcerpt = (blog) => {
  const text = toPlainText(typeof blog.content === "string" ? blog.content : "");
  const words = text ? text.split(" ").length : 0;

  return {
    ...blog,
    content: text.slice(0, EXCERPT_LENGTH),
    readingTime: words ? Math.max(1, Math.round(words / 200)) : 0,
  };
};

const SORTS = {
  "date-desc": { date: -1 },
  "date-asc": { date: 1 },
  "title-asc": { title: 1 },
  "title-desc": { title: -1 },
  trending: { viewsCount: -1, date: -1 },
  "top-rated": { avgRating: -1, reviewsCount: -1, date: -1 },
  "most-reviewed": { reviewsCount: -1, avgRating: -1, date: -1 },
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getDateStart = (date) => {
  const now = Date.now();
  if (date === "today") {
    const ist = new Date(now + IST_OFFSET);
    ist.setUTCHours(0, 0, 0, 0);
    return new Date(ist.getTime() - IST_OFFSET);
  }
  if (date === "week") return new Date(now - 7 * 24 * 60 * 60 * 1000);
  if (date === "month") {
    const d = new Date(now);
    d.setMonth(d.getMonth() - 1);
    return d;
  }
  if (date === "year") {
    const d = new Date(now);
    d.setFullYear(d.getFullYear() - 1);
    return d;
  }
  return null;
};

export async function getBlogByCategory({
  category,
  page = 1,
  limit = 10,
  text = "",
  from = "all", // all | title | content | author | category
  date = "all", // all | today | week | month | year
  sort = "date-desc",
  rating = 0, // minimum average rating
}) {
  try {
    if (!category || typeof category !== "string") {
      return { success: false, msg: "Invalid category!" };
    }

    await connectMongoDB();

    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const safeLimit = Math.min(MAX_LIMIT, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (safePage - 1) * safeLimit;
    const minRating = Math.min(5, Math.max(0, Number(rating) || 0));

    // "web-development" -> matches "web-development" and "Web Development"
    const pattern = category
      .split("-")
      .filter(Boolean)
      .map(escapeRegex)
      .join("[\\s-]+");

    const match = {
      categories: { $regex: `^${pattern}$`, $options: "i" },
      ...PUBLIC_FILTER,
    };

    const dateStart = getDateStart(date);
    if (dateStart) match.date = { $gte: dateStart };

    const q = typeof text === "string" ? text.trim().slice(0, 100) : "";
    if (q) {
      const rx = { $regex: escapeRegex(q), $options: "i" };
      const or = [];

      if (from === "all" || from === "title") or.push({ title: rx });
      if (from === "all" || from === "content") or.push({ content: rx });
      if (from === "all" || from === "category") or.push({ categories: rx });
      if (from === "all" || from === "author") {
        const users = await User.find({ name: rx }).select("_id").limit(200).lean();
        if (users.length) or.push({ creator: { $in: users.map((u) => u._id) } });
      }

      if (!or.length) {
        return { success: true, data: [], total: 0, totalPages: 0, page: safePage };
      }
      match.$or = or;
    }

    const sortStage = { ...(SORTS[sort] || SORTS["date-desc"]), _id: -1 };

    const pipeline = [
      { $match: match },
      {
        $addFields: {
          viewsCount: { $size: { $ifNull: ["$viewedBy", []] } },
          reviewsCount: { $size: { $ifNull: ["$reviews", []] } },
          avgRating: { $ifNull: [{ $avg: "$reviews.rating" }, 0] },
        },
      },
      // Drop heavy fields (content is trimmed later, for the page only)
      { $project: EXCLUDE_FIELDS },
    ];

    const afterStats = {};
    if (minRating > 0) afterStats.avgRating = { $gte: minRating };
    if (sort === "top-rated") afterStats.reviewsCount = { $gt: 0 };
    if (Object.keys(afterStats).length) pipeline.push({ $match: afterStats });

    pipeline.push({
      $facet: {
        items: [{ $sort: sortStage }, { $skip: skip }, { $limit: safeLimit }],
        total: [{ $count: "count" }],
      },
    });

    const [result] = await Blog.aggregate(pipeline)
      .collation({ locale: "en" }) // case-insensitive title sorting
      .allowDiskUse(true);

    const items = (result?.items || []).map(withExcerpt);
    const total = result?.total?.[0]?.count || 0;

    await Blog.populate(items, { path: "creator", select: "_id name image" });

    return {
      success: true,
      data: JSON.parse(JSON.stringify(items)),
      total,
      totalPages: Math.ceil(total / safeLimit),
      page: safePage,
    };
  } catch (error) {
    console.error("Error fetching category blogs:", error);
    return { success: false, msg: "Internal Server Error!" };
  }
}