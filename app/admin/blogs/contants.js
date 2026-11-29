export const BLOG_DEFAULTS = {
  text: "",
  page: 1,
  limit: 10,
  banned: "all",
  category: "all",
  sort: "newest",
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