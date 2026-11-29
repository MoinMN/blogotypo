"use server";

import Contact from "@models/contact";
import connectMongoDB from "@utils/database";
import { verifyAdmin } from "../verifyAdmin";

// Contact requests are few, so everything is fetched once and searched /
// paginated in the browser.
export async function getContacts() {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

    const contacts = await Contact.find().sort({ createdAt: -1 }).lean();

    return {
      success: true,
      data: JSON.parse(JSON.stringify(contacts)),
    };
  } catch (error) {
    console.error("Error while fetching contacts:", error);
    return { success: false, msg: "Internal Server Error!" };
  }
}