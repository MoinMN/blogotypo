"use server";

import User from "@models/user";
import connectMongoDB from "@utils/database";
import { verifyAdmin } from "../verifyAdmin";
import { buildUserQuery } from "./userQuery";

const MAX_LIMIT = 100;

export async function getUsers(params = {}) {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

    const page = Math.max(1, parseInt(params.page) || 1);
    const limit = Math.min(MAX_LIMIT, Math.max(1, parseInt(params.limit) || 10));
    const query = buildUserQuery(params);

    const [users, total] = await Promise.all([
      User.find(query)
        .select(
          "_id name email provider image top_creator createdAt isBanned bannedBy banReason bannedAt"
        )
        .populate("bannedBy", "email name")
        .sort({ createdAt: -1, _id: -1 }) // _id keeps page order stable
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ]);

    return {
      success: true,
      data: JSON.parse(JSON.stringify(users)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  } catch (error) {
    console.log("Error while fetching users:", error);
    return { success: false, msg: "Internal Server Error!" };
  }
}