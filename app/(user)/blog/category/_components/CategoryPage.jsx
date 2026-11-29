"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "next/navigation";
import {
  fetchCategoryBlogs,
  getCategoryQueryKey,
} from "@redux/slices/blog/category.slice";
import BlogCard from "@components/BlogCard";
import BlogSkeleton from "@components/Skeletons/MyBlogSkeleton";
import UniversalPagination from "@components/UniversalPagination";
import BackButton from "@components/BackButton";
import BlogSearchBar, {
  DEFAULT_FILTERS,
  SEARCH_IN_OPTIONS,
} from "@components/BlogSearchBar";

// On a category page every blog is already in the category
const SEARCH_IN = SEARCH_IN_OPTIONS.filter((o) => o.value !== "category");

const CategoryPage = ({ ITEMS_PER_PAGE }) => {
  const { slug } = useParams();
  const dispatch = useDispatch();

  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [copiedLinkTitle, setCopiedLinkTitle] = useState("");

  // Fresh filters when navigating to another category
  useEffect(() => {
    setFilters(DEFAULT_FILTERS);
  }, [slug]);

  // Page belongs to a query: new slug/filters => page 1 automatically
  const queryKey = getCategoryQueryKey(slug, filters);
  const [pageState, setPageState] = useState({ key: queryKey, page: 1 });
  const currentPage = pageState.key === queryKey ? pageState.page : 1;

  const entry = useSelector((state) => state.categoryBlogs.queries[queryKey]);

  // Fetch only the current page (the thunk skips cached / in-flight pages)
  useEffect(() => {
    if (!slug) return;
    dispatch(
      fetchCategoryBlogs({
        category: slug,
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        filters,
      })
    );
  }, [queryKey, currentPage, ITEMS_PER_PAGE, dispatch]);

  const blogs = entry?.pages?.[currentPage];
  const total = entry?.total || 0;
  const totalPages = entry?.totalPages || 0;
  const error = entry?.error;

  const loading = !blogs && !error;
  const isEmpty = blogs && blogs.length === 0;
  const hasActiveFilters =
    Boolean(filters.text.trim()) || filters.date !== "all" || filters.rating > 0;

  const name = slug.split("-").join(" ");

  const retry = () =>
    dispatch(
      fetchCategoryBlogs({
        category: slug,
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        filters,
      })
    );

  return (
    <div className="max-w-7xl mx-auto max-md:px-3 md:px-6 max-md:py-5 md:py-8">
      {/* Header — single line */}
      <div className="flex items-center gap-2 md:gap-3 max-md:mb-4 md:mb-5 flex-wrap">
        <BackButton />

        <div className="w-px h-5 bg-gray-200 dark:bg-gray-100/10 flex-shrink-0" />

        <div className="flex items-center gap-2 min-w-0">
          <span className="text-gray-400 dark:text-gray-500 max-md:text-[10px] md:text-xs uppercase tracking-widest font-semibold flex-shrink-0">
            Category
          </span>
          <i className="fa-solid fa-chevron-right text-gray-300 dark:text-gray-100/20 max-md:text-[9px] md:text-[10px] flex-shrink-0" />
          <h1
            className="max-md:text-base md:text-2xl font-bold text-gray-900 dark:text-gray-100 capitalize truncate"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {name}
          </h1>
        </div>

        {total > 0 && (
          <span className="inline-flex items-center gap-1.5 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400 max-md:text-[10px] md:text-xs font-semibold rounded-full max-md:px-2.5 md:px-3 py-0.5 flex-shrink-0 ml-auto">
            <i className="fa-solid fa-layer-group max-md:text-[9px] md:text-[10px]" />
            {total} {total === 1 ? "blog" : "blogs"}
            {totalPages > 1 && (
              <span className="text-indigo-400 dark:text-indigo-500 font-normal">
                · Page {currentPage}/{totalPages}
              </span>
            )}
          </span>
        )}
      </div>

      {/* Search + filters */}
      <BlogSearchBar
        className="max-md:mb-4 md:mb-5"
        value={filters}
        onChange={setFilters}
        loading={loading}
        total={hasActiveFilters && blogs ? total : undefined}
        searchInOptions={SEARCH_IN}
        features={{ categories: false }}
        placeholder={`Search in ${name}...`}
      />

      {/* Error */}
      {error && !blogs ? (
        <div className="flex flex-col items-center justify-center max-md:h-52 md:h-72 bg-gray-50 dark:bg-[#0f0f22] border border-gray-200 dark:border-gray-100/[0.07] rounded-2xl gap-3">
          <p className="text-gray-500 dark:text-gray-400 text-sm">{error}</p>
          <button
            onClick={retry}
            className="px-4 py-1.5 rounded-lg text-sm font-medium bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/20"
          >
            Try again
          </button>
        </div>
      ) : loading ? (
        /* Loading */
        <div className="flex flex-col max-md:gap-3 md:gap-4">
          {[...Array(3)].map((_, i) => (
            <BlogSkeleton key={i} />
          ))}
        </div>
      ) : isEmpty ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center max-md:h-52 md:h-72 bg-gray-50 dark:bg-[#0f0f22] border border-gray-200 dark:border-gray-100/[0.07] rounded-2xl max-md:gap-2 md:gap-3">
          <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-100/5 flex items-center justify-center">
            <i
              className={`fa-solid ${
                hasActiveFilters ? "fa-magnifying-glass" : "fa-folder-open"
              } text-gray-300 dark:text-gray-600 max-md:text-lg md:text-xl`}
            />
          </div>
          <p className="text-gray-500 dark:text-gray-400 max-md:text-sm md:text-base font-medium">
            {hasActiveFilters ? (
              <>No matching blogs in <span className="text-indigo-500 dark:text-indigo-400 capitalize">&ldquo;{name}&rdquo;</span></>
            ) : (
              <>No blogs found in <span className="text-indigo-500 dark:text-indigo-400 capitalize">&ldquo;{name}&rdquo;</span></>
            )}
          </p>
          <p className="text-gray-400 dark:text-gray-600 max-md:text-xs md:text-sm">
            {hasActiveFilters
              ? "Try a different keyword or remove some filters."
              : "Check back later or explore other categories."}
          </p>
        </div>
      ) : (
        /* Blog list + pagination */
        <>
          <div className="flex flex-col max-md:gap-3 md:gap-4">
            {blogs.map((blog) => (
              <BlogCard
                key={blog._id}
                blog={blog}
                copiedLinkTitle={copiedLinkTitle}
                setCopiedLinkTitle={setCopiedLinkTitle}
              />
            ))}
          </div>

          <UniversalPagination
            currentPage={currentPage}
            totalSize={total}
            itemsPerPage={ITEMS_PER_PAGE}
            onPageChange={(page) => {
              setPageState({ key: queryKey, page });
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}
    </div>
  );
};

export default CategoryPage;