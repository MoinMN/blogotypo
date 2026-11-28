"use server";

import User from "@models/user";
import Contact from "@models/contact";
import connectMongoDB from "@utils/database";
import { getServerSession } from "next-auth";

export async function getContacts() {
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

    // Fetch contacts
    const contacts = await Contact.find()
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true,
      data: JSON.parse(JSON.stringify(contacts)),
    };

  } catch (error) {
    console.error("Error while fetching contacts:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
