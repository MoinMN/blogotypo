"use client";

import {
  BANNED_OPTIONS,
  PAGE_LIMITS,
  PROVIDER_OPTIONS,
  VERIFIED_OPTIONS,
} from "../constants";

const selectClass = `
  px-3 py-2 rounded-2xl text-sm outline-none
  border border-gray-200 dark:border-gray-100/[0.08]
  bg-gray-100 dark:bg-[#0f172a]
  text-gray-700 dark:text-gray-200
`;

const FilterSelect = ({ value, onChange, options, label }) => (
  <select
    aria-label={label}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    className={selectClass}
  >
    {options.map((opt) => (
      <option
        key={opt.value}
        value={opt.value}
        className="bg-gray-100 dark:bg-[#0f172a] text-gray-800 dark:text-gray-200"
      >
        {opt.label}
      </option>
    ))}
  </select>
);

const UsersFilters = ({
  search,
  onSearchChange,
  filters,
  onChange,
  onReset,
  loading,
}) => {
  const hasActiveFilters =
    search.trim() ||
    filters.verified !== "all" ||
    filters.banned !== "all" ||
    filters.provider !== "all";

  return (
    <div className="flex flex-col gap-2 lg:flex-row">
      {/* debounced search */}
      <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-2xl border border-gray-200 dark:border-gray-100/[0.08] bg-gray-100 dark:bg-[#0f172a]">
        <i
          className={`text-gray-400 text-sm ${
            loading
              ? "fa-solid fa-spinner fa-spin"
              : "fa-solid fa-magnifying-glass"
          }`}
        />

        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search name or email..."
          className="
            w-full bg-transparent outline-none text-sm
            text-gray-800 dark:text-gray-100
            placeholder:text-gray-400 dark:placeholder:text-gray-500
          "
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect
          label="Verification"
          value={filters.verified}
          onChange={(verified) => onChange({ verified })}
          options={VERIFIED_OPTIONS}
        />

        <FilterSelect
          label="Status"
          value={filters.banned}
          onChange={(banned) => onChange({ banned })}
          options={BANNED_OPTIONS}
        />

        <FilterSelect
          label="Provider"
          value={filters.provider}
          onChange={(provider) => onChange({ provider })}
          options={PROVIDER_OPTIONS}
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

export default UsersFilters;