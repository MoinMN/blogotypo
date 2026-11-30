"use server";

import User from "@models/user";
import connectMongoDB from "@utils/database";
import { verifyAdmin } from "../verifyAdmin";

export async function bulkDeleteUsers({ ids }) {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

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
