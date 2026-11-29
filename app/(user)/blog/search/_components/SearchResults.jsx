"use client";

import BlogCard from "@components/BlogCard";
import UniversalPagination from "@components/UniversalPagination";
import { BlogBoxSkeleton } from "@components/Skeletons/MyBlogSkeleton";

export default function SearchResults({
  isBusy, blogs, total, search, hasActiveFilters,
  currentPage, itemsPerPage, onPageChange,
  copiedLinkTitle, setCopiedLinkTitle,
}) {
  if (isBusy) return (
    <div className="flex flex-col max-md:gap-3 md:gap-4">
      {[...Array(4)].map((_, i) => <BlogBoxSkeleton key={i} />)}
    </div>
  );

  if (blogs.length > 0) return (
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
        itemsPerPage={itemsPerPage}
        onPageChange={onPageChange}
      />
    </>
  );

  return (
    <div className="flex flex-col items-center justify-center max-md:h-52 md:h-72 bg-gray-50 dark:bg-[#0f0f22] border border-gray-100 dark:border-gray-100/[0.07] rounded-2xl max-md:gap-2 md:gap-3">
      <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-100/5 flex items-center justify-center">
        <i className="fa-solid fa-magnifying-glass text-gray-300 dark:text-gray-600 max-md:text-lg md:text-xl" />
      </div>
      <p className="text-gray-600 dark:text-gray-400 max-md:text-sm md:text-base font-medium text-center px-4">
        {search.trim() ? (
          <>No results for <span className="text-indigo-500 dark:text-indigo-400 font-semibold">&ldquo;{search}&rdquo;</span></>
        ) : hasActiveFilters ? (
          "No blogs match these filters"
        ) : (
          "No blogs published yet"
        )}
      </p>
      {hasActiveFilters && (
        <p className="text-gray-400 dark:text-gray-600 max-md:text-xs md:text-sm">
          Try a different keyword or remove some filters.
        </p>
      )}
    </div>
  );
}