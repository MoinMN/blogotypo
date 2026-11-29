"use client";

import { useEffect, useState } from "react";
import { useSearchParams, usePathname } from "next/navigation";
import { useUI } from "@context/UIContext";
import { H1Header } from "@components/Header";
import BlogSearchBar, { DEFAULT_FILTERS } from "@components/BlogSearchBar";
import { searchBlogs } from "@actions/blog/searchBlogs";
import SearchResults from "./SearchResults";

const CACHE_TTL = 60 * 1000; // 1 minute
const cache = new Map(); // "filters|page" -> { time, res }
const inflight = new Map(); // "filters|page" -> Promise (shared between duplicate calls)

// Keeps the random order of the "nothing searched" view stable between pages.
// New value on every full page reload => new random order.
const SESSION_SEED = Date.now().toString(36);

const buildFilterKey = (f) =>
  JSON.stringify({
    text: f.text.trim(),
    from: f.from,
    date: f.date,
    sort: f.sort,
    rating: f.rating,
    categories: [...f.categories].sort(),
  });

// One request per key: React Strict Mode (dev) runs effects twice, and server
// actions run one at a time, so a duplicate call would double the wait.
const fetchPage = (key, params) => {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.time < CACHE_TTL) return Promise.resolve(cached.res);
  if (inflight.has(key)) return inflight.get(key);

  const promise = searchBlogs(params)
    .then((res) => {
      if (res?.success) cache.set(key, { time: Date.now(), res });
      return res;
    })
    .finally(() => inflight.delete(key));

  inflight.set(key, promise);
  return promise;
};

const SearchPage = ({ ITEMS_PER_PAGE, CATEGORIES = [] }) => {
  const { showAlert } = useUI();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Filters start from the URL so shared links work
  const [filters, setFilters] = useState(() => ({
    ...DEFAULT_FILTERS,
    text: searchParams.get("text") || "",
    from: searchParams.get("from") || "all",
    date: searchParams.get("date") || "all",
    sort: searchParams.get("sort") || "date-desc",
    rating: Number(searchParams.get("rating")) || 0,
    categories: (searchParams.get("cats") || "").split(",").filter(Boolean),
  }));

  // The page belongs to a set of filters: changing a filter => page 1,
  // with no extra request
  const filterKey = buildFilterKey(filters);
  const [pageState, setPageState] = useState(() => ({
    key: filterKey,
    page: Number(searchParams.get("page")) || 1,
  }));
  const currentPage = pageState.key === filterKey ? pageState.page : 1;
  const requestKey = `${filterKey}|${currentPage}`;

  const [data, setData] = useState({
    key: null,
    blogs: [],
    total: 0,
    totalPages: 0,
    limit: ITEMS_PER_PAGE,
  });
  const [copiedLinkTitle, setCopiedLinkTitle] = useState("");

  // Loading until the data on screen belongs to the current filters + page
  const isLoading = data.key !== requestKey;

  // Fetch ONLY the current page
  useEffect(() => {
    let ignore = false;

    fetchPage(requestKey, {
      text: filters.text.trim(),
      from: filters.from,
      date: filters.date,
      sort: filters.sort,
      rating: filters.rating,
      categories: filters.categories,
      page: currentPage,
      limit: ITEMS_PER_PAGE,
      seed: SESSION_SEED,
    })
      .then((res) => {
        if (ignore) return; // a newer search replaced this one

        if (!res?.success) {
          showAlert(res?.msg || "Failed to search blogs!", "danger");
          setData({ key: requestKey, blogs: [], total: 0, totalPages: 0, limit: ITEMS_PER_PAGE });
          return;
        }

        // Page number in the URL is beyond the last page -> jump to the last one
        if (res.total > 0 && res.data.length === 0 && currentPage > 1) {
          setPageState({ key: filterKey, page: res.totalPages });
          return;
        }

        setData({
          key: requestKey,
          blogs: res.data,
          total: res.total,
          totalPages: res.totalPages,
          // the server decides the real page size (50 for the random view)
          limit: res.limit || ITEMS_PER_PAGE,
        });
      })
      .catch((error) => {
        if (ignore) return;
        console.log("Error while searching blogs:", error);
        showAlert("Internal Server Error", "danger");
        setData({ key: requestKey, blogs: [], total: 0, totalPages: 0, limit: ITEMS_PER_PAGE });
      });

    return () => {
      ignore = true;
    };
  }, [requestKey]);

  // Keep the URL in sync WITHOUT a router navigation (router.replace can
  // interfere with a server action that is still running)
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.text.trim()) params.set("text", filters.text.trim());
    if (filters.from !== "all") params.set("from", filters.from);
    if (filters.date !== "all") params.set("date", filters.date);
    if (filters.sort !== "date-desc") params.set("sort", filters.sort);
    if (filters.rating > 0) params.set("rating", filters.rating);
    if (filters.categories.length) params.set("cats", filters.categories.join(","));
    if (currentPage > 1) params.set("page", currentPage);

    const query = params.toString();
    const url = query ? `${pathname}?${query}` : pathname;
    const current = window.location.pathname + window.location.search;
    if (url !== current) window.history.replaceState(window.history.state, "", url);
  }, [requestKey]);

  const onPageChange = (page) => {
    setPageState({ key: filterKey, page });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const hasActiveFilters =
    Boolean(filters.text.trim()) ||
    filters.date !== "all" ||
    filters.rating > 0 ||
    filters.categories.length > 0;

  return (
    <div className="max-w-7xl mx-auto max-md:px-3 md:px-6 max-md:py-5 md:py-8">

      {/* Header */}
      <div className="max-md:mb-4 md:mb-6">
        <div className="flex items-center gap-2 mb-0.5">
          <div className="w-6 h-px bg-indigo-500" />
          <span className="text-indigo-500 dark:text-indigo-400 max-md:text-[10px] md:text-xs font-semibold tracking-widest uppercase">Discover</span>
        </div>
        <H1Header>Search Blogs</H1Header>
      </div>

      <BlogSearchBar
        className="max-md:mb-4 md:mb-5"
        value={filters}
        onChange={setFilters}
        categories={CATEGORIES}
        loading={isLoading}
        total={hasActiveFilters && !isLoading ? data.total : undefined}
      />

      <SearchResults
        isBusy={isLoading}
        blogs={data.blogs}
        total={data.total}
        search={filters.text}
        hasActiveFilters={hasActiveFilters}
        currentPage={currentPage}
        itemsPerPage={data.limit}
        onPageChange={onPageChange}
        copiedLinkTitle={copiedLinkTitle}
        setCopiedLinkTitle={setCopiedLinkTitle}
      />
    </div>
  );
};

export default SearchPage;