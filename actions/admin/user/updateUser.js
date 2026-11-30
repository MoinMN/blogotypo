"use server";

import User from "@models/user";
import connectMongoDB from "@utils/database";
import mongoose from "mongoose";
import { verifyAdmin } from "../verifyAdmin";

export async function updateUser({ id, top_creator }) {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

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
