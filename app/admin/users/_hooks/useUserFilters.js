"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

const DEFAULTS = {
  text: "",
  page: 1,
  limit: 10,
  verified: "all",
  banned: "all",
  provider: "all",
};

// The URL is the single source of truth for search, filters and pagination.
export default function useUserFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = {
    text: searchParams.get("text") || DEFAULTS.text,
    page: Math.max(1, Number(searchParams.get("page")) || DEFAULTS.page),
    limit: Number(searchParams.get("limit")) || DEFAULTS.limit,
    verified: searchParams.get("verified") || DEFAULTS.verified,
    banned: searchParams.get("banned") || DEFAULTS.banned,
    provider: searchParams.get("provider") || DEFAULTS.provider,
  };

  // Changing anything except `page` sends you back to page 1.
  const updateFilters = (changes) => {
    const next = { ...filters, ...changes };
    if (!("page" in changes)) next.page = 1;

    const params = new URLSearchParams();
    Object.entries(next).forEach(([key, value]) => {
      if (String(value) !== String(DEFAULTS[key])) params.set(key, value);
    });

    const url = params.toString() ? `${pathname}?${params}` : pathname;

    // typing shouldn't flood the browser history
    if ("text" in changes) router.replace(url);
    else router.push(url);
  };

  const resetFilters = () =>
    updateFilters({
      text: "",
      verified: DEFAULTS.verified,
      banned: DEFAULTS.banned,
      provider: DEFAULTS.provider,
    });

  return { filters, updateFilters, resetFilters };
}