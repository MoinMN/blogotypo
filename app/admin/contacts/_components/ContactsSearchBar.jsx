"use client";

import FilterSelect from "@components/FilterSelect";
import { PAGE_LIMITS } from "../contants";

// Debounced search box + rows-per-page. No submit button.
const ContactsSearchBar = ({ search, onSearchChange, limit, onLimitChange }) => (
  <div className="flex flex-col md:flex-row gap-2">
    <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-2xl border border-gray-200 dark:border-gray-100/[0.08] bg-gray-100 dark:bg-[#0f172a]">
      <i className="fa-solid fa-magnifying-glass text-gray-400 text-sm" />

      <input
        type="text"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search name, email, subject or message..."
        className="
          w-full bg-transparent outline-none text-sm
          text-gray-800 dark:text-gray-100
          placeholder:text-gray-400 dark:placeholder:text-gray-500
        "
      />
    </div>

    <FilterSelect
      label="Rows per page"
      value={limit}
      onChange={(value) => onLimitChange(Number(value))}
      options={PAGE_LIMITS.map((n) => ({ value: n, label: `${n} / page` }))}
    />
  </div>
);

export default ContactsSearchBar;