"use server";

import Contact from "@models/contact";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";

export async function deleteContact(contactId) {
  try {
    await connectMongoDB();

    // Verify session
    const session = await getServerSession();

    if (!session?.user?.email) {
      return {
        success: false,
        msg: "Please login first!",
      };
    }

    // Verify admin role
    const requestedUser = await User.findOne({
      email: session.user.email,
    }).select("role");

    if (!requestedUser || requestedUser.role !== "admin") {
      return {
        success: false,
        msg: "Unauthorized Access!",
      };
    }

    // Validate contact ID
    if (!contactId || !mongoose.isValidObjectId(contactId)) {
      return {
        success: false,
        msg: "Invalid Contact Id!",
      };
    }

    const deletedContact = await Contact.findByIdAndDelete(contactId);

    if (!deletedContact) {
      return {
        success: false,
        msg: "Contact not found!",
      };
    }

    return {
      success: true,
      msg: "Contact Detail Deleted Successfully!",
    };

  } catch (error) {
    console.error("Error while deleting contact:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
