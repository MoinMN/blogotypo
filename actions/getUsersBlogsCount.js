"use server";

import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";

export async function getUsersBlogsCount() {
  try {
    await connectMongoDB();

    const [users, blogs] = await Promise.all([
      User.countDocuments(),
      Blog.countDocuments(),
    ]);

    return {
      success: true,
      users,
      blogs,
    };
  } catch (error) {
    console.error("Error while fetching users & blogs count:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
