"use server";

import User from "@models/user";
import connectMongoDB from "@utils/database";
import cloudinary from "@utils/cloudinary";
import { getServerSession } from "next-auth";

export async function updateProfileImage(file) {
  try {
    if (!file || typeof file.arrayBuffer !== "function") {
      return {
        success: false,
        msg: "File not found!",
      };
    }

    // Validate image
    if (!file.type?.startsWith("image/")) {
      return {
        success: false,
        msg: "Please upload a valid image!",
      };
    }

    if (file.size > 5 * 1024 * 1024) {
      return {
        success: false,
        msg: "Image size must be less than 5MB!",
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

    // Upload new image first
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadResponse = await cloudinary.v2.uploader.upload(
      `data:${file.type};base64,${buffer.toString("base64")}`,
      {
        folder: "profile_pictures",
        resource_type: "image",
      }
    );

    if (!uploadResponse.secure_url) {
      return {
        success: false,
        msg: "Failed to upload profile image!",
      };
    }

    const oldImage = user.image;

    // Save new image URL
    user.image = uploadResponse.secure_url;
    await user.save();

    // Delete old image after successful database update
    const defaultProfileImage =
      `${process.env.NEXT_PUBLIC_NEXTAUTH_URL}/profiles/default/default_avatar.jpg`;

    if (oldImage && oldImage !== defaultProfileImage) {
      try {
        const urlParts = oldImage.split("/");
        const uploadIndex = urlParts.findIndex(
          (part) => part === "upload"
        );

        if (uploadIndex !== -1) {
          const publicId = urlParts
            .slice(uploadIndex + 1)
            .join("/")
            .replace(/^v\d+\//, "")
            .replace(/\.[^/.]+$/, "");

          await cloudinary.v2.uploader.destroy(publicId);
        }
      } catch (error) {
        console.error(
          "Error deleting old Cloudinary profile image:",
          error
        );
      }
    }

    return {
      success: true,
      msg: "Profile Image Updated!",
      image: user.image,
    };
  } catch (error) {
    console.error("Error handling profile image upload:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}
