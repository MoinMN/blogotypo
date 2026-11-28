"use server";

import User from "@models/user";
import connectMongoDB from "@utils/database";
import { getServerSession } from "next-auth";

export async function getUsers() {
  try {
    await connectMongoDB();

    // Verify session
    const session = await getServerSession();

    if (!session?.user?.email) {
      return {
        success: false,
        msg: "Unauthorized Access!",
      };
    }

    // Verify admin role
    const requestedUser = await User.findOne({
      email: session.user.email,
    }).select("role");

    if (requestedUser?.role !== "admin") {
      return {
        success: false,
        msg: "Unauthorized Access!",
      };
    }

    const users = await User.find({ role: "user" })
      .select(
        "_id name email provider image top_creator createdAt isBanned bannedBy banReason bannedAt"
      )
      .populate("bannedBy", "email name")
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: JSON.parse(JSON.stringify(users)),
    };
  } catch (error) {
    console.log("Error while fetching users:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
