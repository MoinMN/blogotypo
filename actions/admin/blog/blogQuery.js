import User from "@models/user";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Builds the Mongo filter for the admin blogs list.
// Async because creator name/email live in the User collection: we first
// find matching creators, then match blogs by their ids.
export const buildBlogQuery = async ({ text, banned, category } = {}) => {
  const query = {};

  const search = typeof text === "string" ? text.trim().slice(0, 100) : "";
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");

    const creators = await User.find({
      $or: [{ name: regex }, { email: regex }],
    })
      .select("_id")
      .limit(500)
      .lean();

    query.$or = [
      { title: regex },
      { categories: regex },
      { creator: { $in: creators.map((c) => c._id) } },
    ];
  }

  if (banned === "banned") query.creatorBanned = true;
  else if (banned === "unbanned") query.creatorBanned = { $ne: true };

  if (typeof category === "string" && category && category !== "all") {
    query.categories = category;
  }

  return query;
};

export const getBlogSortDirection = (sort) => (sort === "oldest" ? 1 : -1);