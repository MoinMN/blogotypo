"use server";

import User from "@models/user";
import connectMongoDB from "@utils/database";
import { buildUserQuery } from "./userQuery";
import { verifyAdmin } from "../verifyAdmin";

const EXPORT_CAP = 5000;

// Used only by the Excel / PDF export buttons: every user that matches the
// current filters (not just the visible page), capped for safety.
export async function getUsersForExport(params = {}) {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

    const users = await User.find(buildUserQuery(params))
      .select(
        "_id name email provider image top_creator createdAt isBanned bannedBy banReason bannedAt"
      )
      .populate("bannedBy", "email name")
      .sort({ createdAt: -1, _id: -1 })
      .limit(EXPORT_CAP)
      .lean();

    return { success: true, data: JSON.parse(JSON.stringify(users)) };
  } catch (error) {
    console.log("Error while exporting users:", error);
    return { success: false, msg: "Internal Server Error!" };
  }
}