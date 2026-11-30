"use client";

import FilterSelect from "@components/FilterSelect";
import {
  BANNED_OPTIONS,
  BLOG_BANNED_OPTIONS,
  MODERATION_OPTIONS,
  PAGE_LIMITS,
  SORT_OPTIONS,
} from "../contants";

const BlogsFilters = ({
  search,
  onSearchChange,
  filters,
  onChange,
  onReset,
  loading,
}) => {
  const hasActiveFilters =
    search.trim() ||
    filters.banned !== "all" ||
    filters.blogBanned !== "all" ||
    filters.moderation !== "all" ||
    filters.category !== "all";

  return (
    <div className="flex flex-col gap-2 lg:flex-row">
      {/* debounced search */}
      <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-2xl border border-gray-200 dark:border-gray-100/[0.08] bg-gray-100 dark:bg-[#0f172a]">
        <i
          className={`text-gray-400 text-sm ${loading
            ? "fa-solid fa-spinner fa-spin"
            : "fa-solid fa-magnifying-glass"
            }`}
        />

        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search title, creator, email or category..."
          className="
            w-full bg-transparent outline-none text-sm
            text-gray-800 dark:text-gray-100
            placeholder:text-gray-400 dark:placeholder:text-gray-500
          "
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {/* creator (account) banned */}
        <FilterSelect
          label="Creator status"
          value={filters.banned}
          onChange={(banned) => onChange({ banned })}
          options={BANNED_OPTIONS}
        />

        {/* this blog banned (isBanned) */}
        <FilterSelect
          label="Blog status"
          value={filters.blogBanned}
          onChange={(blogBanned) => onChange({ blogBanned })}
          options={BLOG_BANNED_OPTIONS}
        />

        {/* published | reviewing | banned */}
        <FilterSelect
          label="Moderation"
          value={filters.moderation}
          onChange={(moderation) => onChange({ moderation })}
          options={MODERATION_OPTIONS}
        />

        <FilterSelect
          label="Sort"
          value={filters.sort}
          onChange={(sort) => onChange({ sort })}
          options={SORT_OPTIONS}
        />

        <FilterSelect
          label="Rows per page"
          value={filters.limit}
          onChange={(limit) => onChange({ limit: Number(limit) })}
          options={PAGE_LIMITS.map((n) => ({ value: n, label: `${n} / page` }))}
        />

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="px-3 py-2 rounded-2xl text-sm font-medium bg-gray-200 dark:bg-gray-100/[0.06] text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-100/[0.1] transition-all"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
};

export default BlogsFilters;