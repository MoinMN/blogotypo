"use server";

import User from "@models/user";
import Blog from "@models/blog";
import connectMongoDB from "@utils/database";
import moment from "moment";
import { verifyAdmin } from "../verifyAdmin";

export async function getDashboardStats() {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

    // Date ranges
    const today = moment().startOf("day");
    const yesterday = moment().subtract(1, "days").startOf("day");
    const thisMonth = moment().startOf("month");
    const lastMonth = moment().subtract(1, "months").startOf("month");
    const thisYear = moment().startOf("year");
    const lastYear = moment().subtract(1, "years").startOf("year");
    const last30Days = moment().subtract(30, "days").startOf("day");

    // Builds the 6 range counts for any model/date field
    const rangeCounts = (Model, field) => [
      Model.countDocuments({ [field]: { $gte: today.toDate() } }),
      Model.countDocuments({
        [field]: { $gte: yesterday.toDate(), $lt: today.toDate() },
      }),
      Model.countDocuments({ [field]: { $gte: thisMonth.toDate() } }),
      Model.countDocuments({
        [field]: { $gte: lastMonth.toDate(), $lt: thisMonth.toDate() },
      }),
      Model.countDocuments({ [field]: { $gte: thisYear.toDate() } }),
      Model.countDocuments({
        [field]: { $gte: lastYear.toDate(), $lt: thisYear.toDate() },
      }),
    ];

    const [users, blogs, activeAuthorsResult] = await Promise.all([
      Promise.all([
        ...rangeCounts(User, "createdAt"),
        User.countDocuments(), // Total users
        User.countDocuments({ isBanned: true }), // Banned users
      ]),

      Promise.all([
        ...rangeCounts(Blog, "date"),
        Blog.countDocuments(), // Total blogs
        Blog.countDocuments({
          moderationStatus: "banned",
          isBanned: true,
        }), // Banned blogs
        Blog.countDocuments({
          moderationStatus: "reviewing",
        }), // Blogs awaiting review
        Blog.countDocuments({
          moderationStatus: "published",
          isBanned: { $ne: true },
          creatorBanned: { $ne: true },
        }), // Published blogs
      ]),

      // Unique authors who published in the last 30 days
      Blog.aggregate([
        {
          $match: {
            date: { $gte: last30Days.toDate() },
            moderationStatus: "published",
            isBanned: { $ne: true },
            creatorBanned: { $ne: true },
          },
        },
        { $group: { _id: "$creator" } },
        { $count: "count" },
      ]),
    ]);

    const userStats = {
      today: users[0],
      yesterday: users[1],
      thisMonth: users[2],
      lastMonth: users[3],
      thisYear: users[4],
      lastYear: users[5],
      total: users[6],
      banned: users[7],
    };

    const blogStats = {
      today: blogs[0],
      yesterday: blogs[1],
      thisMonth: blogs[2],
      lastMonth: blogs[3],
      thisYear: blogs[4],
      lastYear: blogs[5],
      total: blogs[6],
      banned: blogs[7],
    };

    // ---- Insights ----
    // Growth: new users this month vs last month
    let growth = 0;
    if (userStats.lastMonth > 0) {
      growth =
        ((userStats.thisMonth - userStats.lastMonth) / userStats.lastMonth) *
        100;
    } else if (userStats.thisMonth > 0) {
      growth = 100;
    }

    // Engagement: % of users who published in the last 30 days
    const activeAuthors = activeAuthorsResult[0]?.count || 0;
    const engagementRate =
      userStats.total > 0 ? (activeAuthors / userStats.total) * 100 : 0;

    const engagementLabel =
      engagementRate >= 40 ? "High" : engagementRate >= 15 ? "Medium" : "Low";

    const insights = {
      growth: Number(growth.toFixed(1)),
      activeAuthors,
      engagementRate: Number(engagementRate.toFixed(1)),
      engagementLabel,
    };

    return { success: true, userStats, blogStats, insights };
  } catch (error) {
    console.error("Error while fetching dashboard stats:", error);
    return { success: false, msg: "Internal Server Error!" };
  }
}