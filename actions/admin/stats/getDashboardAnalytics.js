"use server";

import User from "@models/user";
import Blog from "@models/blog";
import connectMongoDB from "@utils/database";
import moment from "moment";
import { verifyAdmin } from "../verifyAdmin";
import ModerationStats from "@models/moderationstat";

// Timezone used to bucket days/months. Change if your admins are elsewhere.
const TZ = "Asia/Kolkata";

// Turns [{_id:"2026-11", count:4}] into a lookup object
const toMap = (rows) =>
  rows.reduce((acc, r) => {
    acc[r._id] = r.count;
    return acc;
  }, {});

export async function getDashboardAnalytics() {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

    const sixMonthsAgo = moment().subtract(5, "months").startOf("month");
    const sevenDaysAgo = moment().subtract(6, "days").startOf("day");

    const bucket = (Model, field, format, from) =>
      Model.aggregate([
        { $match: { [field]: { $gte: from.toDate() } } },
        {
          $group: {
            _id: { $dateToString: { format, date: `$${field}`, timezone: TZ } },
            count: { $sum: 1 },
          },
        },
      ]);

    const [
      monthlyUsers,
      monthlyBlogs,
      dailyUsers,
      dailyBlogs,
      topAuthorRows,
      categoryRows,
      roleRows,
      moderationStats,
    ] = await Promise.all([
      bucket(User, "createdAt", "%Y-%m", sixMonthsAgo),
      bucket(Blog, "date", "%Y-%m", sixMonthsAgo),
      bucket(User, "createdAt", "%Y-%m-%d", sevenDaysAgo),
      bucket(Blog, "date", "%Y-%m-%d", sevenDaysAgo),

      Blog.aggregate([
        { $match: { author: { $ne: null } } },
        { $group: { _id: "$author", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),

      Blog.aggregate([
        { $match: { category: { $nin: [null, ""] } } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 },
      ]),

      User.aggregate([
        { $group: { _id: "$role", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),

      ModerationStats.findOne().lean()
    ]);

    // ---- 6 month trend (zero-filled) ----
    const mu = toMap(monthlyUsers);
    const mb = toMap(monthlyBlogs);
    const monthly = [];
    for (let i = 5; i >= 0; i--) {
      const m = moment().subtract(i, "months");
      const key = m.format("YYYY-MM");
      monthly.push({
        label: m.format("MMM"),
        full: m.format("MMMM YYYY"),
        users: mu[key] || 0,
        blogs: mb[key] || 0,
      });
    }

    // ---- 7 day trend (zero-filled) ----
    const du = toMap(dailyUsers);
    const db = toMap(dailyBlogs);
    const daily = [];
    for (let i = 6; i >= 0; i--) {
      const d = moment().subtract(i, "days");
      const key = d.format("YYYY-MM-DD");
      daily.push({
        label: d.format("ddd"),
        full: d.format("DD MMM YYYY"),
        users: du[key] || 0,
        blogs: db[key] || 0,
      });
    }

    // ---- Top authors (attach user details) ----
    const authorIds = topAuthorRows.map((a) => a._id);
    const authorDocs = await User.find({ _id: { $in: authorIds } })
      .select("name username image")
      .lean();
    const authorMap = new Map(authorDocs.map((u) => [String(u._id), u]));

    const topAuthors = topAuthorRows.map((a) => {
      const u = authorMap.get(String(a._id));
      return {
        id: String(a._id),
        name: u?.name || u?.username || "Unknown author",
        username: u?.username || "",
        image: u?.image || "",
        blogs: a.count,
      };
    });

    return {
      success: true,
      analytics: {
        monthly,
        daily,
        topAuthors,
        categories: categoryRows.map((c) => ({
          label: String(c._id),
          value: c.count,
        })),
        roles: roleRows.map((r) => ({
          label: r._id ? String(r._id) : "unassigned",
          value: r.count,
        })),
        moderationStats: {
          totalSpamDetected: moderationStats?.totalSpamDetected || 0,
          totalBlogsBanned: moderationStats?.totalBlogsBanned || 0,
          totalBlogsDeleted: moderationStats?.totalBlogsDeleted || 0,
          totalUsersBanned: moderationStats?.totalUsersBanned || 0,
          totalBlogsSentForReview: moderationStats?.totalBlogsSentForReview || 0,
          totalBlogsPublishedAfterReview:
            moderationStats?.totalBlogsPublishedAfterReview || 0,
          totalBlogsCleared: moderationStats?.totalBlogsCleared || 0,
        },
      },
    };
  } catch (error) {
    console.error("Error while fetching dashboard analytics:", error);
    return { success: false, msg: "Internal Server Error!" };
  }
}