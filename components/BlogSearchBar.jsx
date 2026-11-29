"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import useDebounce from "@hooks/useDebounce";

/* ───────────────────────── Options & defaults ───────────────────────── */

export const DEFAULT_FILTERS = {
  text: "",
  from: "all", // where the text is searched
  date: "all",
  sort: "date-desc",
  rating: 0, // minimum average rating (0 = any)
  categories: [], // selected category names
};

export const SEARCH_IN_OPTIONS = [
  { value: "all", label: "All Fields" },
  { value: "title", label: "Title" },
  { value: "category", label: "Category" },
  { value: "content", label: "Content" },
  { value: "author", label: "Author" },
];

export const DATE_OPTIONS = [
  { value: "all", label: "All Time" },
  { value: "today", label: "Today" },
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "year", label: "This Year" },
];

export const SORT_OPTIONS = [
  { value: "date-desc", label: "Newest First" },
  { value: "date-asc", label: "Oldest First" },
  { value: "trending", label: "Trending (Most Viewed)" },
  { value: "top-rated", label: "Top Rated" },
  { value: "most-reviewed", label: "Most Reviewed" },
  { value: "title-asc", label: "Title A–Z" },
  { value: "title-desc", label: "Title Z–A" },
];

export const RATING_OPTIONS = [
  { value: 0, label: "Any rating" },
  { value: 4, label: "4 stars & up" },
  { value: 3, label: "3 stars & up" },
  { value: 2, label: "2 stars & up" },
];

const DEFAULT_FEATURES = {
  searchIn: true, // "search in" dropdown inside the bar
  sort: true,
  date: true,
  rating: true,
  categories: true, // category chips (needs the `categories` prop)
  recent: true, // recent searches dropdown
  shortcut: true, // press "/" to focus the bar
};

const RECENT_KEY = "blogotypo:recent-searches";
const MAX_RECENT = 5;

const labelOf = (options, value) =>
  options.find((o) => o.value === value)?.label || value;

/* ───────────────────────── Small pieces ───────────────────────── */

const FilterSelect = ({ label, value, onChange, options }) => (
  <div className="flex flex-col gap-1 flex-1 min-w-[140px]">
    <label className="text-gray-400 dark:text-gray-500 max-md:text-[10px] md:text-xs font-semibold uppercase tracking-wider">
      {label}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="bg-gray-100 dark:bg-[#0a0a14] border border-gray-200 dark:border-gray-100/10 text-gray-700 dark:text-gray-300 rounded-xl max-md:px-2 md:px-3 max-md:py-1.5 md:py-2 max-md:text-xs md:text-sm outline-none cursor-pointer transition-colors duration-200 hover:border-indigo-300 dark:hover:border-indigo-500/40"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value} className="bg-gray-100 dark:bg-[#0a0a14] text-gray-800 dark:text-gray-200">
          {o.label}
        </option>
      ))}
    </select>
  </div>
);

/* ───────────────────────── Main component ───────────────────────── */

const BlogSearchBar = ({
  value,
  onChange,
  features: featureOverrides,
  categories = [],
  searchInOptions = SEARCH_IN_OPTIONS, // pass a subset to hide options
  loading = false,
  total, // optional: shows "N results" under the bar
  placeholder = "Search by title, author, category or content...",
  debounce = 500,
  className = "",
}) => {
  const features = { ...DEFAULT_FEATURES, ...featureOverrides };
  const v = { ...DEFAULT_FILTERS, ...value };

  const inputRef = useRef(null);
  const valueRef = useRef(v);
  const lastEmitted = useRef(v.text);
  valueRef.current = v;

  const [text, setText] = useState(v.text);
  const [focused, setFocused] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [recent, setRecent] = useState([]);

  const update = (patch) => onChange({ ...v, ...patch });
  const typing = text.trim() !== v.text.trim();

  /* Sync when the parent changes text from outside (URL, "clear all", ...) */
  useEffect(() => {
    if (v.text !== lastEmitted.current) {
      lastEmitted.current = v.text;
      setText(v.text);
    }
  }, [v.text]);

  /* Debounced emit */
  const debouncedText = useDebounce(text, debounce);

  useEffect(() => {
    const next = debouncedText.trim();
    if (next === valueRef.current.text.trim()) return;
    lastEmitted.current = next;
    onChange({ ...valueRef.current, text: next });
    if (next.length >= 2) saveRecent(next);
  }, [debouncedText]);

  /* Recent searches (localStorage, fully guarded) */
  useEffect(() => {
    if (!features.recent) return;
    try {
      const saved = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      if (Array.isArray(saved)) setRecent(saved.slice(0, MAX_RECENT));
    } catch {}
  }, [features.recent]);

  const persistRecent = (list) => {
    setRecent(list);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(list));
    } catch {}
  };

  function saveRecent(term) {
    if (!features.recent) return;
    setRecent((prev) => {
      const list = [term, ...prev.filter((r) => r.toLowerCase() !== term.toLowerCase())].slice(0, MAX_RECENT);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(list));
      } catch {}
      return list;
    });
  }

  /* "/" focuses the search bar */
  useEffect(() => {
    if (!features.shortcut) return;
    const onKey = (e) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el?.isContentEditable) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [features.shortcut]);

  const commitText = (next) => {
    setText(next);
    lastEmitted.current = next;
    onChange({ ...v, text: next });
  };

  /* Active filter badges */
  const badges = [];
  if (features.searchIn && v.from !== "all")
    badges.push({ id: "from", icon: "fa-crosshairs", label: `In ${labelOf(searchInOptions, v.from)}`, clear: () => update({ from: "all" }) });
  if (features.date && v.date !== "all")
    badges.push({ id: "date", icon: "fa-calendar", label: labelOf(DATE_OPTIONS, v.date), clear: () => update({ date: "all" }) });
  if (features.sort && v.sort !== "date-desc")
    badges.push({ id: "sort", icon: "fa-arrow-down-wide-short", label: labelOf(SORT_OPTIONS, v.sort), clear: () => update({ sort: "date-desc" }) });
  if (features.rating && v.rating > 0)
    badges.push({ id: "rating", icon: "fa-star", label: `${v.rating}★ & up`, clear: () => update({ rating: 0 }) });
  if (features.categories)
    v.categories.forEach((c) =>
      badges.push({ id: `cat-${c}`, icon: "fa-tag", label: c, clear: () => update({ categories: v.categories.filter((x) => x !== c) }) })
    );

  const clearAll = () => {
    const patch = {};
    if (features.searchIn) patch.from = "all";
    if (features.date) patch.date = "all";
    if (features.sort) patch.sort = "date-desc";
    if (features.rating) patch.rating = 0;
    if (features.categories) patch.categories = [];
    update(patch);
  };

  const toggleCategory = (name) =>
    update({
      categories: v.categories.includes(name)
        ? v.categories.filter((c) => c !== name)
        : [...v.categories, name],
    });

  const hasPanel =
    features.sort || features.date || features.rating || (features.categories && categories.length > 0);
  const showRecent = features.recent && focused && !text && recent.length > 0;
  const showCount = typeof total === "number" && !loading && !typing;

  return (
    <div className={`relative ${className}`} role="search">
      {/* ── Bar ── */}
      <div className="flex items-center bg-gray-100 dark:bg-[#0f0f22] border border-gray-200 dark:border-gray-100/[0.08] hover:border-indigo-300 dark:hover:border-indigo-500/40 focus-within:border-indigo-500 dark:focus-within:border-indigo-500/70 rounded-2xl shadow-sm dark:shadow-none transition-all duration-200">
        {/* Icon / spinner */}
        <div className="flex-shrink-0 max-md:pl-3 md:pl-4 text-gray-400 dark:text-gray-500">
          {typing ? (
            <svg className="animate-spin w-4 h-4 text-indigo-500 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" aria-hidden="true">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
          ) : (
            <i className={`fa-solid fa-magnifying-glass max-md:text-sm md:text-base ${loading ? "text-indigo-500 dark:text-indigo-400 animate-pulse" : ""}`} />
          )}
        </div>

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              if (text) commitText("");
              else e.currentTarget.blur();
            }
            if (e.key === "Enter") {
              const next = text.trim();
              commitText(next);
              if (next.length >= 2) saveRecent(next);
            }
          }}
          placeholder={placeholder}
          aria-label="Search blogs"
          className="flex-1 min-w-0 bg-transparent outline-none max-md:px-2 md:px-3 max-md:py-3 md:py-3.5 max-md:text-sm md:text-base text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600"
        />

        {/* Clear */}
        {text && (
          <button
            type="button"
            onClick={() => {
              commitText("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="flex-shrink-0 max-md:px-2 md:px-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors duration-200"
          >
            <i className="fa-solid fa-xmark max-md:text-xs md:text-sm" />
          </button>
        )}

        {/* "/" hint */}
        {features.shortcut && !text && !focused && (
          <kbd className="max-md:hidden flex-shrink-0 mr-2 px-1.5 py-0.5 rounded-md text-[10px] font-semibold text-gray-400 dark:text-gray-500 border border-gray-200 dark:border-gray-100/10">
            /
          </kbd>
        )}

        {/* Search in */}
        {features.searchIn && (
          <>
            <div className="w-px max-md:h-5 md:h-6 bg-gray-200 dark:bg-gray-100/10 flex-shrink-0" />
            <select
              value={v.from}
              onChange={(e) => update({ from: e.target.value })}
              aria-label="Search in"
              className="bg-transparent outline-none max-md:px-2 md:px-3 max-md:py-3 md:py-3.5 max-md:text-xs md:text-sm text-gray-600 dark:text-gray-400 cursor-pointer flex-shrink-0 max-md:max-w-[90px] md:max-w-none"
            >
              {searchInOptions.map((o) => (
                <option key={o.value} value={o.value} className="bg-gray-100 dark:bg-[#0f0f22] text-gray-800 dark:text-gray-200">
                  {o.label}
                </option>
              ))}
            </select>
          </>
        )}

        {/* Filters toggle */}
        {hasPanel && (
          <>
            <div className="w-px max-md:h-5 md:h-6 bg-gray-200 dark:bg-gray-100/10 flex-shrink-0" />
            <button
              type="button"
              onClick={() => setPanelOpen((p) => !p)}
              aria-expanded={panelOpen}
              aria-label="Toggle filters"
              className={`flex items-center gap-2 flex-shrink-0 max-md:px-3 md:px-4 max-md:py-3 md:py-3.5 max-md:text-xs md:text-sm font-semibold rounded-r-2xl transition-colors duration-200 ${
                panelOpen
                  ? "text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10"
                  : "text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"
              }`}
            >
              <i className={`fa-solid fa-sliders max-md:text-[10px] md:text-xs transition-transform duration-300 ${panelOpen ? "rotate-90" : ""}`} />
              <span className="max-sm:hidden">Filters</span>
              {badges.length > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-indigo-600 text-gray-100 text-[10px] font-bold flex items-center justify-center">
                  {badges.length}
                </span>
              )}
            </button>
          </>
        )}
      </div>

      {/* ── Recent searches ── */}
      {showRecent && (
        <div
          onMouseDown={(e) => e.preventDefault()}
          className="absolute z-20 left-0 right-0 mt-2 p-1.5 bg-gray-50 dark:bg-[#0f0f22] border border-gray-200 dark:border-gray-100/[0.08] rounded-2xl shadow-lg dark:shadow-none"
        >
          <div className="flex items-center justify-between px-3 py-1.5">
            <span className="text-gray-400 dark:text-gray-500 max-md:text-[10px] md:text-xs font-semibold">Recent searches</span>
            <button
              type="button"
              onClick={() => persistRecent([])}
              className="text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 max-md:text-[10px] md:text-xs transition-colors"
            >
              Clear
            </button>
          </div>
          {recent.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => commitText(term)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left max-md:text-sm md:text-base text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-100/[0.05] transition-colors"
            >
              <i className="fa-solid fa-clock-rotate-left text-[11px] text-gray-400 dark:text-gray-500" />
              <span className="truncate">{term}</span>
            </button>
          ))}
        </div>
      )}

      {/* ── Filter panel ── */}
      <AnimatePresence initial={false}>
        {hasPanel && panelOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ duration: 0.22, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="mt-2 p-3 bg-gray-50 dark:bg-[#0f0f22] border border-gray-100 dark:border-gray-100/[0.08] rounded-2xl flex flex-col gap-3">
              <div className="flex flex-wrap gap-2">
                {features.sort && (
                  <FilterSelect label="Sort by" value={v.sort} onChange={(sort) => update({ sort })} options={SORT_OPTIONS} />
                )}
                {features.date && (
                  <FilterSelect label="Date range" value={v.date} onChange={(date) => update({ date })} options={DATE_OPTIONS} />
                )}
                {features.rating && (
                  <FilterSelect
                    label="Rating"
                    value={v.rating}
                    onChange={(r) => update({ rating: Number(r) })}
                    options={RATING_OPTIONS}
                  />
                )}
              </div>

              {features.categories && categories.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-gray-400 dark:text-gray-500 max-md:text-[10px] md:text-xs font-semibold uppercase tracking-wider">
                    Categories
                  </span>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                    {categories.map((name) => {
                      const on = v.categories.includes(name);
                      return (
                        <button
                          key={name}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggleCategory(name)}
                          className={`px-3 py-1 rounded-full border max-md:text-[11px] md:text-xs font-medium transition-colors duration-200 ${
                            on
                              ? "bg-indigo-600 border-indigo-600 text-gray-100"
                              : "bg-gray-100 dark:bg-gray-100/[0.04] border-gray-200 dark:border-gray-100/10 text-gray-600 dark:text-gray-400 hover:border-indigo-300 dark:hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-300"
                          }`}
                        >
                          {name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Active filters + result count ── */}
      {(badges.length > 0 || showCount) && (
        <div className="flex flex-wrap items-center gap-2 mt-2 px-1">
          {showCount && (
            <span className="text-gray-400 dark:text-gray-500 max-md:text-[10px] md:text-xs">
              <span className="text-gray-700 dark:text-gray-300 font-semibold">{total}</span>{" "}
              result{total !== 1 ? "s" : ""}
              {v.text && (
                <>
                  {" "}for <span className="text-indigo-500 dark:text-indigo-400 font-medium">&ldquo;{v.text}&rdquo;</span>
                </>
              )}
            </span>
          )}

          {badges.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={b.clear}
              aria-label={`Remove filter ${b.label}`}
              className="inline-flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-300 max-md:text-[10px] md:text-xs font-medium rounded-full px-2.5 py-0.5 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors"
            >
              <i className={`fa-solid ${b.icon} text-[9px]`} />
              {b.label}
              <i className="fa-solid fa-xmark text-[9px] opacity-70" />
            </button>
          ))}

          {badges.length > 1 && (
            <button
              type="button"
              onClick={clearAll}
              className="text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 max-md:text-[10px] md:text-xs transition-colors"
            >
              Clear all
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default BlogSearchBar;