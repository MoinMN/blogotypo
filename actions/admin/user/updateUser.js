"use server";

import User from "@models/user";
import connectMongoDB from "@utils/database";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";

export async function updateUser({ id, top_creator }) {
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

    // Validate payload
    if (
      !id ||
      !mongoose.isValidObjectId(id) ||
      typeof top_creator !== "boolean"
    ) {
      return {
        success: false,
        msg: "Invalid payload!",
      };
    }

    const user = await User.findById(id);

    if (!user) {
      return {
        success: false,
        msg: "User not found!",
      };
    }

    user.top_creator = top_creator;
    await user.save();

    return {
      success: true,
      msg: "Data Updated Successfully!",
    };
  } catch (error) {
    console.log("Error while updating user:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
