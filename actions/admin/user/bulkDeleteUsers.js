"use server";

import User from "@models/user";
import connectMongoDB from "@utils/database";
import { getServerSession } from "next-auth";

export async function bulkDeleteUsers({ ids }) {
  try {
    await connectMongoDB();

    const session = await getServerSession();

    if (!session?.user?.email) {
      return { success: false, msg: "Unauthorized Access!" };
    }

    const adminUser = await User.findOne({
      email: session.user.email,
    }).select("role");

    if (adminUser?.role !== "admin") {
      return { success: false, msg: "Unauthorized Access!" };
    }

    if (!Array.isArray(ids) || ids.length === 0) {
      return { success: false, msg: "No users selected!" };
    }

    await User.deleteMany({
      _id: { $in: ids },
    });

    return {
      success: true,
      msg: "Users deleted successfully!",
    };
  } catch (error) {
    console.log("Error in bulk delete users:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
