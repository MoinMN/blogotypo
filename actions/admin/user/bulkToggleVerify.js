"use server";

import User from "@models/user";
import connectMongoDB from "@utils/database";
import { verifyAdmin } from "../verifyAdmin";

export async function bulkToggleVerify({ ids, top_creator }) {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

    if (
      !Array.isArray(ids) ||
      ids.length === 0 ||
      typeof top_creator !== "boolean"
    ) {
      return { success: false, msg: "Invalid payload!" };
    }

    await User.updateMany(
      { _id: { $in: ids } },
      { $set: { top_creator } }
    );

    return {
      success: true,
      msg: "Users updated successfully!",
    };
  } catch (error) {
    console.log("Error in bulk verify users:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
