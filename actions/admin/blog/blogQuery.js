import User from "@models/user";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const buildBlogQuery = async ({
  text,
  banned,
  category,
  isBanned,
  moderationStatus,
} = {}) => {
  const query = {};
  const and = [];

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

  // creator (account) banned
  if (banned === "banned") query.creatorBanned = true;
  else if (banned === "unbanned") query.creatorBanned = { $ne: true };

  // this blog banned
  if (isBanned === true) query.isBanned = true;
  else if (isBanned === false) query.isBanned = { $ne: true };

  // moderation status (old docs without the field count as published)
  if (moderationStatus === "published") {
    and.push({
      $or: [
        { moderationStatus: "published" },
        { moderationStatus: { $exists: false } },
        { moderationStatus: null },
      ],
    });
  } else if (["reviewing", "banned"].includes(moderationStatus)) {
    query.moderationStatus = moderationStatus;
  }

  if (typeof category === "string" && category && category !== "all") {
    query.categories = category;
  }

  if (and.length) query.$and = and;
  return query;
};

export const getBlogSortDirection = (sort) => (sort === "oldest" ? 1 : -1);