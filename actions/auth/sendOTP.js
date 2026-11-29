"use server";

import { sendMail } from "@lib/mail/sendMail";
import { after } from "next/server";
import OTPModel from "@models/OTP";
import connectMongoDB from "@utils/database";
import otpTemplate from "@utils/templates/otpTemplate";
import { randomInt } from "crypto";

export async function generateOTP({ email }) {
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return {
      success: false,
      msg: "Please enter a valid email!",
    };
  }

  try {
    await connectMongoDB();

    // Generate secure 6-digit OTP
    const otp = randomInt(100000, 1000000).toString();

    // Set expiration to 5 minutes
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Save or overwrite existing OTP
    await OTPModel.findOneAndUpdate(
      { email },
      { otp, expiresAt },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      }
    );

    after(async () => {
      try {
        await sendMail({
          to: email,
          subject: "OTP Verification for Your Blogotypo Account",
          html: otpTemplate(otp),
        });
      } catch (mailError) {
        console.error("OTP send mail:", mailError);
      }
    });

    return {
      success: true,
      msg: "OTP sent successfully!",
    };

  } catch (error) {
    console.error("OTP Generation Error:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
