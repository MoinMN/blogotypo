"use server";

import Contact from "@models/contact";
import connectMongoDB from "@utils/database";
import mongoose from "mongoose";
import { verifyAdmin } from "../verifyAdmin";

export async function deleteContact(contactId) {
  try {
    await connectMongoDB();

    const auth = await verifyAdmin();
    if (!auth.success) return auth;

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
