export const BLOG_DEFAULTS = {
  text: "",
  page: 1,
  limit: 10,
  banned: "all",
  category: "all",
  sort: "newest",
  blogBanned: "all",
  moderation: "all",
};

export const PAGE_LIMITS = [10, 20, 30, 40, 50, 100];

export const BANNED_OPTIONS = [
  { value: "all", label: "All creators" },
  { value: "banned", label: "Creator banned" },
  { value: "unbanned", label: "Creator active" },
];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

// this blog's isBanned flag
export const BLOG_BANNED_OPTIONS = [
  { value: "all", label: "All blogs" },
  { value: "banned", label: "Banned" },
  { value: "active", label: "Not banned" },
];

export const MODERATION_OPTIONS = [
  { value: "all", label: "All Moderation" },
  { value: "published", label: "Published" },
  { value: "reviewing", label: "Reviewing" },
  { value: "banned", label: "Banned" },
];