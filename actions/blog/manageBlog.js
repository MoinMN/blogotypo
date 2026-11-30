"use server";

import Blog from "@models/blog";
import User from "@models/user";
import connectMongoDB from "@utils/database";
import cloudinary from "@utils/cloudinary";
import { getServerSession } from "next-auth";
import { sanitizeBlogContent } from "@utils/blog/sanitizeBlogContent";
import mongoose from "mongoose";
import {
  evaluateBlogSpam,
  buildModerationFields,
  applySpamStrike,
  stripSpamFields,
} from "@actions/blog/spamModeration";

// Get authenticated user
async function getAuthenticatedUser() {
  const session = await getServerSession();

  if (!session?.user?.email) {
    return { error: "Unauthorized!" };
  }

  // isBanned must be selected, otherwise the ban check below never works
  const user = await User.findOne({
    email: session.user.email,
  }).select("_id role isBanned");

  if (!user) {
    return { error: "User not found!" };
  }

  if (user.isBanned) {
    return {
      error: "Your account has been permanently banned. You cannot manage blogs.",
    };
  }

  return { user };
}

// Parse and validate blog form data
async function parseBlogFormData(formData, isUpdate = false) {
  if (!(formData instanceof FormData)) {
    throw new Error("Invalid form data!");
  }

  const blogDataString = formData.get("blogData");

  if (typeof blogDataString !== "string") {
    throw new Error("Blog data not found!");
  }

  const blogData = JSON.parse(blogDataString);
  const { title, content, categories } = blogData;

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof content !== "string" ||
    !content.trim() ||
    !Array.isArray(categories) ||
    categories.length === 0
  ) {
    throw new Error("Data Not Found in Backend!");
  }

  if (isUpdate && !mongoose.isValidObjectId(blogData._id)) {
    throw new Error("Invalid Blog ID!");
  }

  const normalizedCategories = categories
    .filter((cat) => typeof cat === "string" && cat.trim())
    .map((cat) =>
      cat.trim().split(/\s+/).join("-").toLowerCase()
    );

  if (!normalizedCategories.length) {
    throw new Error("Please select at least one valid category!");
  }

  return {
    ...blogData,
    title: title.trim(),
    content: sanitizeBlogContent(content.trim()),
    categories: normalizedCategories,
  };
}

// Upload thumbnail to Cloudinary
async function uploadThumbnail(file) {
  if (!file || typeof file.arrayBuffer !== "function") {
    throw new Error("Invalid file upload!");
  }

  if (!file.type?.startsWith("image/")) {
    throw new Error("Please upload a valid image!");
  }

  const maxSize = 5 * 1024 * 1024;

  if (file.size > maxSize) {
    throw new Error("Image size must be less than 5MB!");
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const base64Image =
    `data:${file.type};base64,${buffer.toString("base64")}`;

  const response = await cloudinary.v2.uploader.upload(
    base64Image,
    {
      folder: "blog_thumbnails",
      resource_type: "image",
    }
  );

  if (!response.secure_url) {
    throw new Error("Failed to upload image!");
  }

  return response;
}

// Generate unique slug
async function generateSlug(title, excludeId = null) {
  let baseSlug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!baseSlug) {
    baseSlug = Math.random().toString(36).substring(2, 10);
  }

  let slug = baseSlug;
  let counter = 0;

  while (
    await Blog.findOne({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    }).select("_id")
  ) {
    counter++;
    slug = `${baseSlug}-${counter}`;
  }

  return slug;
}

// Delete Cloudinary image
async function deleteThumbnail(imageUrl) {
  if (!imageUrl) return;

  try {
    const urlParts = imageUrl.split("/");
    const uploadIndex = urlParts.findIndex(
      (part) => part === "upload"
    );

    if (uploadIndex === -1) return;

    const publicId = urlParts
      .slice(uploadIndex + 1)
      .join("/")
      .replace(/^v\d+\//, "")
      .replace(/\.[^/.]+$/, "");

    await cloudinary.v2.uploader.destroy(publicId);
  } catch (error) {
    console.error("Error deleting Cloudinary image:", error);
  }
}

// Check blog ownership or admin role
function canManageBlog(blog, user) {
  const creatorId = blog.creator?._id || blog.creator;

  return (
    creatorId.toString() === user._id.toString() ||
    user.role === "admin"
  );
}

// Message shown to the owner after create / update
function getModerationMessage(status, accountBanned, doneText) {
  if (status === "banned") {
    return accountBanned
      ? "Your blog was flagged as spam and your account has been banned."
      : "Your blog was flagged as spam and banned. Repeated spam will get your account banned.";
  }

  if (status === "reviewing") {
    return "Your blog was saved, but it is hidden while we review it.";
  }

  return doneText;
}

// ---------------- CREATE BLOG ---------------- //

export async function createBlog(formData) {
  try {
    await connectMongoDB();

    const { user, error } = await getAuthenticatedUser();

    if (error) {
      return { success: false, msg: error };
    }

    const blogData = await parseBlogFormData(formData);

    // published (< 30) | reviewing (30-59) | banned (>= 60)
    const spam = await evaluateBlogSpam({
      title: blogData.title,
      content: blogData.content,
      categories: blogData.categories,
    });

    const file = formData.get("thumbnail_image");

    const uploadResponse = await uploadThumbnail(file);

    const slug = await generateSlug(blogData.title);

    const newBlog = await Blog.create({
      creator: user._id,
      title: blogData.title,
      categories: blogData.categories,
      slug,
      content: blogData.content,
      thumbnail_image: uploadResponse.secure_url,
      spamStrikeApplied: false,

      // moderationStatus, isBanned, banReason, spamScore, spamReasons, spamDetectedAt
      ...buildModerationFields(spam),
    });

    // A banned blog is a strike. 3 strikes ban the account.
    let accountBanned = false;

    if (spam.status === "banned") {
      ({ accountBanned } = await applySpamStrike({
        blogId: newBlog._id,
        creatorId: user._id,
      }));
    }

    const populatedBlog = await Blog.findById(newBlog._id)
      .populate({
        path: "creator",
        model: "User",
        select: "_id name image",
      })
      .lean();

    return {
      success: true,
      msg: getModerationMessage(spam.status, accountBanned, "Blog Created Successfully!"),
      moderationStatus: spam.status,
      accountBanned,
      newBlog: JSON.parse(JSON.stringify(stripSpamFields(populatedBlog))),
    };
  } catch (error) {
    console.error("Error while creating blog:", error);

    return {
      success: false,
      msg: error.message || "Internal Server Error!",
    };
  }
}

// ---------------- UPDATE BLOG ---------------- //

export async function updateBlog(formData) {
  try {
    await connectMongoDB();

    const { user, error } = await getAuthenticatedUser();

    if (error) {
      return { success: false, msg: error };
    }

    const blogData = await parseBlogFormData(formData, true);
    const file = formData.get("thumbnail_image");

    const blog = await Blog.findById(blogData._id);

    if (!blog) {
      return { success: false, msg: "Blog not found!" };
    }

    if (!canManageBlog(blog, user)) {
      return {
        success: false,
        msg: "Unauthorized! You can only edit your own blog.",
      };
    }

    // Banned blogs (or blogs of a banned account) can't be edited, only deleted
    if (
      blog.creatorBanned === true ||
      blog.isBanned === true ||
      blog.moderationStatus === "banned"
    ) {
      return {
        success: false,
        msg: "This blog is banned and can't be edited!",
      };
    }

    const oldThumbnail = blog.thumbnail_image;
    const currentStatus = blog.moderationStatus || "published";

    // Score the NEW content
    const spam = await evaluateBlogSpam({
      title: blogData.title,
      content: blogData.content,
      categories: blogData.categories,
      excludeBlogId: blog._id,
    });

    if (file && typeof file.arrayBuffer === "function") {
      const uploadResponse = await uploadThumbnail(file);
      blog.thumbnail_image = uploadResponse.secure_url;
    }

    if (blog.title !== blogData.title) {
      blog.slug = await generateSlug(blogData.title, blog._id);
    }

    blog.title = blogData.title;
    blog.categories = blogData.categories;
    blog.content = blogData.content;

    // published / reviewing / banned, based on the new score.
    // A reviewing blog that is now clean goes back to published.
    blog.set(buildModerationFields(spam, currentStatus));

    await blog.save();

    // Delete old image only after successful save
    if (
      oldThumbnail &&
      oldThumbnail !== blog.thumbnail_image
    ) {
      await deleteThumbnail(oldThumbnail);
    }

    // A blog edited into spam is a strike against its creator
    let accountBanned = false;

    if (blog.moderationStatus === "banned") {
      ({ accountBanned } = await applySpamStrike({
        blogId: blog._id,
        creatorId: blog.creator,
      }));
    }

    const updatedBlog = await Blog.findById(blog._id)
      .populate({
        path: "creator",
        model: "User",
        select: "_id name image",
      })
      .lean();

    return {
      success: true,
      msg: getModerationMessage(blog.moderationStatus, accountBanned, "Blog Updated Successfully!"),
      moderationStatus: blog.moderationStatus,
      accountBanned,
      updatedBlog: JSON.parse(JSON.stringify(stripSpamFields(updatedBlog))),
    };
  } catch (error) {
    console.error("Error while updating blog:", error);

    return {
      success: false,
      msg: error.message || "Internal Server Error!",
    };
  }
}

// ---------------- DELETE BLOG ---------------- //

export async function deleteBlog(blogId) {
  try {
    await connectMongoDB();

    if (!mongoose.isValidObjectId(blogId)) {
      return { success: false, msg: "Invalid Blog ID!" };
    }

    const { user, error } = await getAuthenticatedUser();

    if (error) {
      return { success: false, msg: error };
    }

    const blog = await Blog.findById(blogId);

    if (!blog) {
      return { success: false, msg: "Blog not found!" };
    }

    if (!canManageBlog(blog, user)) {
      return {
        success: false,
        msg: "Unauthorized! You can only delete your own blog.",
      };
    }

    const thumbnail = blog.thumbnail_image;

    // Banned blogs can be deleted. The strike stays on the user
    // (spamStrikes), so deleting a banned blog doesn't erase it.
    await Blog.findByIdAndDelete(blogId);

    await deleteThumbnail(thumbnail);

    return {
      success: true,
      msg: "Blog deleted successfully!",
    };
  } catch (error) {
    console.error("Error while deleting blog:", error);

    return {
      success: false,
      msg: "Internal Server Error!",
    };
  }
}