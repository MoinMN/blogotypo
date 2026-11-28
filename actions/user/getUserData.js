"use server";

import { getServerSession } from "next-auth";
import User from "@models/user";
import connectMongoDB from "@utils/database";

export async function getUserData() {
  try {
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
    }).lean();

    if (!user) {
      return {
        success: false,
        msg: "User not found!",
      };
    }

    return {
      success: true,
      user: JSON.parse(JSON.stringify(user)),
    };
  } catch (error) {
    console.error("Error fetching user data:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
