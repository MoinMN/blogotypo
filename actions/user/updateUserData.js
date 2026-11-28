"use server";

import User from "@models/user";
import { getServerSession } from "next-auth";
import connectMongoDB from "@utils/database";

export async function updateUserData({ name, email }) {
  try {
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim()
    ) {
      return {
        success: false,
        msg: "Data not received to backend!",
      };
    }

    const session = await getServerSession();

    if (!session?.user?.email) {
      return {
        success: false,
        msg: "Unauthorized!",
      };
    }

    await connectMongoDB();

    const user = await User.findOne({
      email: session.user.email,
    });

    if (!user) {
      return {
        success: false,
        msg: "User Not Found!",
      };
    }

    if (user.email !== email.trim()) {
      return {
        success: false,
        msg: "Unauthorized Request!",
      };
    }

    user.name = name.trim();

    await user.save();

    return {
      success: true,
      msg: "Data Updated Successfully!",
      name: user.name,
    };
  } catch (error) {
    console.error("Error updating user data:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
