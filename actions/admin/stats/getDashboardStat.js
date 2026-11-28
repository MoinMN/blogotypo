"use server";

import User from "@models/user";
import Blog from "@models/blog";
import connectMongoDB from "@utils/database";
import { getServerSession } from "next-auth";
import moment from "moment";

export async function getDashboardStats() {
  try {
    await connectMongoDB();

    // Verify session
    const session = await getServerSession();

    if (!session?.user?.email) {
      return {
        success: false,
        msg: "Please login first!",
      };
    }

    // Verify admin role
    const requestedUser = await User.findOne({
      email: session.user.email,
    }).select("role");

    if (!requestedUser || requestedUser.role !== "admin") {
      return {
        success: false,
        msg: "Unauthorized Access!",
      };
    }

    // Date ranges
    const today = moment().startOf("day");
    const yesterday = moment().subtract(1, "days").startOf("day");
    const thisMonth = moment().startOf("month");
    const lastMonth = moment().subtract(1, "months").startOf("month");
    const thisYear = moment().startOf("year");
    const lastYear = moment().subtract(1, "years").startOf("year");

    // User statistics
    const userStatsPromise = Promise.all([
      User.countDocuments({
        createdAt: { $gte: today.toDate() },
      }),
      User.countDocuments({
        createdAt: {
          $gte: yesterday.toDate(),
          $lt: today.toDate(),
        },
      }),
      User.countDocuments({
        createdAt: { $gte: thisMonth.toDate() },
      }),
      User.countDocuments({
        createdAt: {
          $gte: lastMonth.toDate(),
          $lt: thisMonth.toDate(),
        },
      }),
      User.countDocuments({
        createdAt: { $gte: thisYear.toDate() },
      }),
      User.countDocuments({
        createdAt: {
          $gte: lastYear.toDate(),
          $lt: thisYear.toDate(),
        },
      }),
      User.countDocuments(),
    ]);

    // Blog statistics
    const blogStatsPromise = Promise.all([
      Blog.countDocuments({
        date: { $gte: today.toDate() },
      }),
      Blog.countDocuments({
        date: {
          $gte: yesterday.toDate(),
          $lt: today.toDate(),
        },
      }),
      Blog.countDocuments({
        date: { $gte: thisMonth.toDate() },
      }),
      Blog.countDocuments({
        date: {
          $gte: lastMonth.toDate(),
          $lt: thisMonth.toDate(),
        },
      }),
      Blog.countDocuments({
        date: { $gte: thisYear.toDate() },
      }),
      Blog.countDocuments({
        date: {
          $gte: lastYear.toDate(),
          $lt: thisYear.toDate(),
        },
      }),
      Blog.countDocuments(),
    ]);

    // Execute both groups concurrently
    const [users, blogs] = await Promise.all([
      userStatsPromise,
      blogStatsPromise,
    ]);

    const userStats = {
      today: users[0],
      yesterday: users[1],
      thisMonth: users[2],
      lastMonth: users[3],
      thisYear: users[4],
      lastYear: users[5],
      total: users[6],
    };

    const blogStats = {
      today: blogs[0],
      yesterday: blogs[1],
      thisMonth: blogs[2],
      lastMonth: blogs[3],
      thisYear: blogs[4],
      lastYear: blogs[5],
      total: blogs[6],
    };

    return {
      success: true,
      userStats,
      blogStats,
    };

  } catch (error) {
    console.error("Error while fetching dashboard stats:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
