"use server";

import { after } from "next/server";
import User from "@models/user";
import OTPModel from "@models/OTP";
import connectMongoDB from "@utils/database";
import bcrypt from "bcrypt";
import welcomeTemplate from "@utils/templates/welcomeTemplate";
import { sendMail } from "@lib/mail/sendMail";

export async function registerUser({ email, name, password, otp }) {
  if (!email || !name || !password || !otp) {
    return {
      success: false,
      msg: "All fields are required!",
    };
  }

  try {
    await connectMongoDB();

    const userExists = await User.findOne({ email });

    if (userExists) {
      return {
        success: false,
        msg: "Email Already Exists!",
      };
    }

    const otpRecord = await OTPModel.findOne({ email, otp });

    if (!otpRecord) {
      return {
        success: false,
        msg: "Invalid OTP!",
      };
    }

    if (otpRecord.expiresAt < new Date()) {
      await OTPModel.deleteOne({ email });

      return {
        success: false,
        msg: "OTP has expired!",
      };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      name,
      role: "user",
      password: hashedPassword,
      provider: "credentials",
    });

    await OTPModel.deleteOne({ email });

    // Runs AFTER the response is sent, so the user doesn't wait for the mail.
    // A mail failure never affects registration.
    after(async () => {
      try {
        await sendMail({
          to: user.email,
          subject: "Welcome to Blogotypo!",
          html: welcomeTemplate(user.name),
        });
      } catch (mailError) {
        console.error("Welcome email failed:", mailError);
      }
    });

    return {
      success: true,
      msg: "User Registered Successfully!",
    };

  } catch (error) {
    console.error("Registration Error:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}