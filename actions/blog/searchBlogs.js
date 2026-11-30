"use server";

import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import PUBLIC_FILTER from "./publicBlogFilter";

const MAX_LIMIT = 50;
const MAX_CATEGORIES = 20;
const IST_OFFSET = 5.5 * 60 * 60 * 1000;

// false = empty search returns ALL blogs, newest first, paginated normally.
// true  = empty search returns all blogs in a random order, 50 per page.
const RANDOM_BROWSE = false;
const RANDOM_PAGE_SIZE = 50;
// The random order stays the same for this long (so page 1, 2, 3... don't
// repeat or skip blogs), then it reshuffles. Client can also pass its own `seed`.
const RANDOM_SEED_WINDOW = 60 * 60 * 1000; // 1 hour

const ALLOWED_FROM = ["all", "title", "content", "category", "author"];

// Heavy fields not sent to the client. viewsCount / reviewsCount / avgRating
// are returned instead. Spam internals are never sent either.
const EXCLUDE_FIELDS = {
  reviews: 0,
  viewedBy: 0,
  spamScore: 0,
  spamReasons: 0,
  spamDetectedAt: 0,
  spamStrikeApplied: 0,
};

// `content` is replaced by a short plain-text excerpt (see withExcerpt)
const EXCERPT_LENGTH = 300;

const SORTS = {
  "date-desc": { date: -1 },
  "date-asc": { date: 1 },
  "title-asc": { title: 1 },
  "title-desc": { title: -1 },
  "trending": { viewsCount: -1, date: -1 },
  "top-rated": { avgRating: -1, reviewsCount: -1, date: -1 },
  "most-reviewed": { reviewsCount: -1, avgRating: -1, date: -1 },
};

// Sorts that depend on the computed stats fields
const STATS_SORTS = ["trending", "top-rated", "most-reviewed"];

// Computed stats (same stage is reused everywhere)
const STATS_STAGE = {
  $addFields: {
    viewsCount: { $size: { $ifNull: ["$viewedBy", []] } },
    reviewsCount: { $size: { $ifNull: ["$reviews", []] } },
    avgRating: { $ifNull: [{ $avg: "$reviews.rating" }, 0] },
  },
};

// Every aggregate goes through this so allowDiskUse + collation always apply.
const runAggregate = (pipeline) =>
  Blog.aggregate(pipeline).option({
    allowDiskUse: true,
    collation: { locale: "en" }, // case-insensitive title sorting
  });

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// "Web Development" / "web-development" -> /^web[\s-]+development$/i
const categoryRegex = (name) =>
  new RegExp(
    `^${name.trim().split(/[\s-]+/).filter(Boolean).map(escapeRegex).join("[\\s-]+")}$`,
    "i"
  );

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

// Runs on the current page only: strips HTML, keeps the start of the text and
// works out the reading time from the FULL content.
const withExcerpt = (blog) => {
  const text = toPlainText(typeof blog.content === "string" ? blog.content : "");
  const words = text ? text.split(" ").length : 0;

  return {
    ...blog,
    content: text.slice(0, EXCERPT_LENGTH),
    readingTime: words ? Math.max(1, Math.round(words / 200)) : 0,
  };
};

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

// ---- seeded shuffle (same seed => same order on every page) ----
const hashSeed = (str) => {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
};

const mulberry32 = (a) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const seededShuffle = (arr, seed) => {
  const rand = mulberry32(hashSeed(String(seed)));
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/**
 * Paginated blog search. Every option is optional, so searchBlogs({})
 * returns the newest blogs (page 1) — that is what the search page loads with.
 * Only PUBLIC blogs are ever returned (see PUBLIC_FILTER).
 *
 * text        free text
 * from        all | title | content | category | author   (where `text` searches)
 * date        all | today | week | month | year
 * sort        random | date-desc | date-asc | title-asc | title-desc | trending | top-rated | most-reviewed
 * rating      minimum average rating (0-5)
 * categories  array of category names (blog must be in ANY of them)
 * page, limit
 * seed        optional; keeps the random order stable between pages
 *
 * RANDOM (browse) MODE: only when RANDOM_BROWSE is true. Then, with no text,
 * no categories, date = all, rating = 0 and sort "random" (or the default
 * "date-desc"), blogs are returned in a random order, 50 per page.
 */
export async function searchBlogs({
  text = "",
  from = "all",
  date = "all",
  sort = "date-desc",
  rating = 0,
  categories = [],
  page = 1,
  limit = 10,
  seed = "",
} = {}) {
  try {
    if (!ALLOWED_FROM.includes(from)) {
      return { success: false, data: [], msg: "Invalid search type!" };
    }

    await connectMongoDB();

    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const minRating = Math.min(5, Math.max(0, Number(rating) || 0));

    const match = { ...PUBLIC_FILTER };

    const dateStart = getDateStart(date);
    if (dateStart) match.date = { $gte: dateStart };

    const categoryRegexes = (Array.isArray(categories) ? categories : [])
      .filter((c) => typeof c === "string" && c.trim())
      .slice(0, MAX_CATEGORIES)
      .map(categoryRegex);
    if (categoryRegexes.length) match.categories = { $in: categoryRegexes };

    const q = typeof text === "string" ? text.trim().slice(0, 100) : "";

    // ---------------------------------------------------------------
    // RANDOM / BROWSE MODE (nothing searched, nothing filtered)
    // ---------------------------------------------------------------
    const isBrowse =
      RANDOM_BROWSE &&
      !q &&
      !categoryRegexes.length &&
      date === "all" &&
      minRating === 0 &&
      (sort === "random" || sort === "date-desc");

    let pageIds;
    let total;
    let safeLimit;
    let usedSeed;

    if (isBrowse) {
      safeLimit = RANDOM_PAGE_SIZE;
      const skip = (safePage - 1) * safeLimit;

      usedSeed =
        (typeof seed === "string" || typeof seed === "number") && String(seed).trim()
          ? String(seed).trim().slice(0, 50)
          : String(Math.floor(Date.now() / RANDOM_SEED_WINDOW));

      // Only _id values (12 bytes each) — no blog content is read here.
      const all = await Blog.find(match).select("_id").sort({ _id: 1 }).lean();
      total = all.length;

      pageIds = seededShuffle(
        all.map((b) => b._id),
        usedSeed
      ).slice(skip, skip + safeLimit);
    } else {
      // -------------------------------------------------------------
      // NORMAL SEARCH MODE
      // -------------------------------------------------------------
      safeLimit = Math.min(MAX_LIMIT, Math.max(1, parseInt(limit, 10) || 10));
      const skip = (safePage - 1) * safeLimit;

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
          return { success: true, data: [], total: 0, totalPages: 0, page: safePage, msg: "No Blog Found!" };
        }
        match.$or = or;
      }

      // "random" with filters applied falls back to newest first
      const sortKey = sort === "random" ? "date-desc" : sort;
      const sortStage = { ...(SORTS[sortKey] || SORTS["date-desc"]), _id: -1 };

      // Filters that depend on the computed stats
      const afterStats = {};
      if (minRating > 0) afterStats.avgRating = { $gte: minRating };
      if (sortKey === "top-rated") afterStats.reviewsCount = { $gt: 0 };
      const hasStatsFilter = Object.keys(afterStats).length > 0;
      const needsStats = STATS_SORTS.includes(sortKey) || hasStatsFilter;

      // 1. IDs for the current page (tiny documents only)
      let idPipeline;
      if (needsStats) {
        idPipeline = [
          { $match: match },
          STATS_STAGE,
          {
            $project: {
              _id: 1,
              date: 1,
              title: 1,
              viewsCount: 1,
              reviewsCount: 1,
              avgRating: 1,
            },
          },
        ];
        if (hasStatsFilter) idPipeline.push({ $match: afterStats });
        idPipeline.push(
          { $sort: sortStage },
          { $skip: skip },
          { $limit: safeLimit },
          { $project: { _id: 1 } }
        );
      } else {
        // Project to tiny documents BEFORE sorting. Otherwise the sort holds
        // skip+limit FULL blogs (huge `content`) in memory and overflows 32 MB
        // on deep pages (e.g. the last page).
        idPipeline = [
          { $match: match },
          { $project: { _id: 1, date: 1, title: 1 } },
          { $sort: sortStage },
          { $skip: skip },
          { $limit: safeLimit },
          { $project: { _id: 1 } },
        ];
      }

      // 2. Total count (separate query, no $facet)
      const countPromise = hasStatsFilter
        ? runAggregate([
          { $match: match },
          STATS_STAGE,
          { $match: afterStats },
          { $project: { _id: 1 } },
          { $count: "count" },
        ]).then((r) => r?.[0]?.count || 0)
        : Blog.countDocuments(match);

      const [idRows, count] = await Promise.all([runAggregate(idPipeline), countPromise]);

      pageIds = idRows.map((r) => r._id);
      total = count;
    }

    const totalPages = Math.ceil(total / safeLimit);

    if (!pageIds.length) {
      return {
        success: true,
        data: [],
        total,
        totalPages,
        page: safePage,
        seed: usedSeed,
        limit: safeLimit,
        msg: total === 0 ? "No Blog Found!" : "",
      };
    }

    // ---------------------------------------------------------------
    // Full blogs for THIS PAGE only
    // ---------------------------------------------------------------
    const docs = await runAggregate([
      { $match: { _id: { $in: pageIds } } },
      STATS_STAGE,
      { $project: EXCLUDE_FIELDS },
    ]);

    // Keep the order of pageIds (random or sorted)
    const byId = new Map(docs.map((d) => [String(d._id), d]));
    const items = pageIds
      .map((id) => byId.get(String(id)))
      .filter(Boolean)
      .map(withExcerpt);

    await Blog.populate(items, { path: "creator", select: "_id name image" });

    return {
      success: true,
      data: JSON.parse(JSON.stringify(items)),
      total,
      totalPages,
      page: safePage,
      seed: usedSeed,
      limit: safeLimit,
      msg: total === 0 ? "No Blog Found!" : "",
    };
  } catch (error) {
    console.log("Error while fetching blogs:", error);
    return { success: false, data: [], msg: "Internal Server Error!" };
  }
}