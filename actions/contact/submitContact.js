"use server";

import connectMongoDB from "@utils/database";
import Contact from "@models/contact";

export async function submitContact(contactForm) {
  try {
    const { name, email, subject, message } = contactForm || {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !subject.trim() ||
      !message.trim()
    ) {
      return {
        success: false,
        msg: "All fields are required",
      };
    }

    await connectMongoDB();

    await Contact.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
    });

    return {
      success: true,
      msg: "Form submitted successfully",
    };
  } catch (error) {
    if (error.name === "ValidationError") {
      const errorMessage = Object.values(error.errors)
        .map((err) => err.message)
        .join("\n");

      return {
        success: false,
        msg: errorMessage,
      };
    }

    console.error("Contact submission error:", error);

    return {
      success: false,
      msg: "Internal server error",
    };
  }
}
