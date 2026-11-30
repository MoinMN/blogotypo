export const REVIEW_DEFAULTS = {
  text: "",
  banned: "all",
  category: "all",
  sort: "newest",
  page: 1,
  limit: 10,
};

export const PAGE_LIMITS = [10, 20, 30, 40, 50, 100];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "spam-high", label: "Highest spam score" },
  { value: "spam-low", label: "Lowest spam score" },
];

export const BANNED_OPTIONS = [
  { value: "all", label: "All creators" },
  { value: "banned", label: "Creator banned" },
  { value: "unbanned", label: "Creator active" },
];