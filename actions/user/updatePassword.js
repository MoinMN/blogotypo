"use server";

import User from "@models/user";
import { getServerSession } from "next-auth";
import connectMongoDB from "@utils/database";
import bcrypt from "bcrypt";

export async function updatePassword({
  current_password,
  new_password,
  confirm_password,
}) {
  try {
    if (!new_password || !confirm_password) {
      return {
        success: false,
        msg: "Password & Confirmed Password Required!",
      };
    }

    if (new_password !== confirm_password) {
      return {
        success: false,
        msg: "Password & Confirm Password Mismatched!",
      };
    }

    if (new_password.length < 8) {
      return {
        success: false,
        msg: "Password must contain at least 8 characters!",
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

    // Verify current password if user already has one
    if (user.password) {
      if (!current_password) {
        return {
          success: false,
          msg: "Current Password Required!",
        };
      }

      const isPasswordMatched = await bcrypt.compare(
        current_password,
        user.password
      );

      if (!isPasswordMatched) {
        return {
          success: false,
          msg: "Incorrect Password!",
        };
      }
    }

    const hashedPassword = await bcrypt.hash(new_password, 10);

    user.password = hashedPassword;

    await user.save();

    return {
      success: true,
      msg: "Password Updated Successfully!",
    };
  } catch (error) {
    console.error("Error updating password:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
