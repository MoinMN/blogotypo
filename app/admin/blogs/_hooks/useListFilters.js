"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

// Generic URL <-> filters hook for admin list pages.
// `defaults` defines every key and its default (numbers are parsed as numbers).
// Values equal to their default are left out of the URL.
export default function useListFilters(defaults) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = {};
  Object.keys(defaults).forEach((key) => {
    const raw = searchParams.get(key);

    if (typeof defaults[key] === "number") {
      const n = Number(raw);
      filters[key] = n > 0 ? n : defaults[key];
    } else {
      filters[key] = raw || defaults[key];
    }
  });

  // Changing anything except `page` sends you back to page 1.
  const updateFilters = (changes) => {
    const next = { ...filters, ...changes };
    if (!("page" in changes)) next.page = 1;

    const params = new URLSearchParams();
    Object.entries(next).forEach(([key, value]) => {
      if (String(value) !== String(defaults[key])) params.set(key, value);
    });

    const url = params.toString() ? `${pathname}?${params}` : pathname;

    // typing shouldn't flood the browser history
    if ("text" in changes) router.replace(url);
    else router.push(url);
  };

  // Resets everything except the keys in `keep` (page size, sort...)
  const resetFilters = (keep = ["page", "limit"]) => {
    const changes = {};
    Object.keys(defaults).forEach((key) => {
      if (!keep.includes(key)) changes[key] = defaults[key];
    });
    updateFilters(changes);
  };

  return { filters, updateFilters, resetFilters };
}