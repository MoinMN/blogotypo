"use client";

import { useEffect, useState } from "react";
import BlogCard from "@components/BlogCard";
import UniversalPagination from "@components/UniversalPagination";
import MyBlogSkeleton, {
  BlogBoxSkeleton,
} from "@components/Skeletons/MyBlogSkeleton";
import { H1Header } from "@components/Header";
import { useUI } from "@context/UIContext";
import {
  useGetMyBlogsQuery,
  useDeleteMyBlogMutation,
} from "@redux/services/myBlogsApi";

// Banned blog: shown with a "Banned" tag. No link (can't be viewed), no edit.
// The only action left is Delete.
const BannedBlogCard = ({ blog, onDelete, deleting }) => (
  <div className="flex items-center justify-between gap-3 bg-red-50/50 dark:bg-red-500/[0.04] border border-red-100 dark:border-red-500/20 rounded-2xl max-md:p-3 md:p-4">
    <div className="flex items-center min-w-0 max-md:gap-2.5 md:gap-4">
      {blog.thumbnail_image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={blog.thumbnail_image}
          alt=""
          className="object-cover rounded-xl grayscale opacity-60 shrink-0 max-md:w-14 max-md:h-14 md:w-24 md:h-20"
        />
      ) : (
        <div className="rounded-xl bg-gray-100 dark:bg-gray-100/5 shrink-0 max-md:w-14 max-md:h-14 md:w-24 md:h-20" />
      )}

      <div className="min-w-0">
        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 dark:bg-red-500/15 text-red-600 dark:text-red-400 font-semibold uppercase tracking-wider max-md:text-[9px] md:text-[11px] max-md:px-2 md:px-2.5 py-0.5 mb-1">
          <i className="fa-solid fa-ban" />
          Banned
        </span>

        <h3 className="text-gray-500 dark:text-gray-400 font-semibold truncate max-md:text-sm md:text-base">
          {blog.title}
        </h3>

        <p className="text-gray-400 dark:text-gray-600 max-md:text-[10px] md:text-xs">
          This blog is hidden and can&apos;t be viewed or edited.
        </p>
      </div>
    </div>

    <button
      type="button"
      onClick={() => onDelete(blog)}
      disabled={deleting}
      className="shrink-0 flex items-center gap-1.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed max-md:px-2.5 max-md:py-1.5 max-md:text-[11px] md:px-4 md:py-2 md:text-sm"
    >
      {deleting ? (
        <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
      ) : (
        <i className="fa-solid fa-trash" />
      )}
      Delete
    </button>
  </div>
);

const MyBlogsPage = () => {
  const { showAlert } = useUI();

  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [copiedLinkTitle, setCopiedLinkTitle] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // `data`        = last result (kept while the next page loads)
  // `currentData` = result for the CURRENT page + limit only
  const { data, currentData, error, isLoading, isFetching, refetch } =
    useGetMyBlogsQuery({ page, limit: itemsPerPage });

  const [deleteMyBlog] = useDeleteMyBlogMutation();

  const blogs = currentData?.blogs ?? [];
  const total = currentData?.total ?? data?.total ?? 0;

  // Loading a page we have no data for yet
  const isSwitching = isFetching && !currentData;

  // The server moves us to the last page if our page no longer exists
  // (e.g. the last blog of the last page was deleted).
  useEffect(() => {
    if (currentData?.page && currentData.page !== page) {
      setPage(currentData.page);
    }
  }, [currentData?.page]);

  const handleDelete = async (blog) => {
    if (!window.confirm(`Delete "${blog.title}"? This can't be undone.`)) return;

    setDeletingId(blog._id);
    try {
      await deleteMyBlog(blog._id).unwrap();
      showAlert("Blog deleted successfully!", "success");
    } catch (err) {
      showAlert(err?.error || "Failed to delete blog!", "danger");
    } finally {
      setDeletingId(null);
    }
  };

  // ── Initial Full Skeleton ──
  if (isLoading) {
    return <MyBlogSkeleton />;
  }

  // ── Error State (only when there is nothing to show) ──
  if (error && !data) {
    return (
      <div className="max-w-7xl mx-auto max-md:px-3 md:px-6 max-md:py-5 md:py-8">
        <div className="flex flex-col items-center justify-center max-md:h-52 md:h-72 bg-gray-50 dark:bg-[#0f0f22] border border-gray-100 dark:border-gray-100/[0.07] rounded-2xl max-md:gap-2 md:gap-3">
          <div className="w-12 h-12 rounded-full bg-red-50 dark:bg-red-500/10 flex items-center justify-center">
            <i className="fa-solid fa-triangle-exclamation text-red-500 dark:text-red-400 max-md:text-lg md:text-xl" />
          </div>

          <p className="text-gray-700 dark:text-gray-300 max-md:text-sm md:text-base font-medium">
            Failed to load blogs
          </p>

          <p className="text-gray-400 dark:text-gray-600 max-md:text-xs md:text-sm">
            {error?.error || "Something went wrong."}
          </p>

          <button
            type="button"
            onClick={refetch}
            className="rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white font-medium transition-colors max-md:px-3 max-md:py-1.5 max-md:text-xs md:px-4 md:py-2 md:text-sm"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const isEmpty = !isSwitching && total === 0;

  return (
    <div className="max-w-7xl mx-auto max-md:px-3 md:px-6 max-md:py-5 md:py-8">

      {/* ── Header ── */}
      <div className="flex items-center justify-between gap-3 max-md:mb-4 md:mb-6">

        {/* Left */}
        <div>
          <div className="flex items-center gap-2 max-md:mb-1 md:mb-1.5">
            <div className="w-6 h-px bg-indigo-500" />

            <span className="text-indigo-500 dark:text-indigo-400 max-md:text-[10px] md:text-xs font-semibold tracking-widest uppercase">
              Dashboard
            </span>
          </div>

          <H1Header>{isEmpty ? "No Blogs Yet" : "My Blogs"}</H1Header>

          {total > 0 && (
            <p className="text-gray-400 dark:text-gray-500 max-md:text-[11px] md:text-sm md:mt-1">
              You have{" "}
              <span className="text-gray-700 dark:text-gray-200 font-semibold">
                {total}
              </span>{" "}
              blog{total > 1 ? "s" : ""}
            </p>
          )}
        </div>

        {/* Right */}
        <div className="flex items-center max-md:gap-1.5 md:gap-2">

          <label className="text-gray-500 dark:text-gray-400 max-md:text-[10px] md:text-sm whitespace-nowrap">
            Per Page
          </label>

          <select
            value={itemsPerPage}
            onChange={(e) => {
              setPage(1);
              setItemsPerPage(Number(e.target.value));
            }}
            className="
              bg-gray-100 dark:bg-[#0f0f22]
              border border-gray-200 dark:border-gray-100/10
              text-gray-700 dark:text-gray-300
              rounded-xl
              outline-none
              cursor-pointer
              transition-all duration-200
              hover:border-indigo-300 dark:hover:border-indigo-500/40
              focus:border-indigo-500 dark:focus:border-indigo-500/50
              max-md:px-2 max-md:py-1.5
              md:px-3 md:py-2
              max-md:text-[11px]
              md:text-sm
            "
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
          </select>
        </div>
      </div>

      {/* ── Empty State ── */}
      {isEmpty ? (
        <div className="flex flex-col items-center justify-center max-md:h-56 md:h-80 bg-gray-50 dark:bg-[#0f0f22] border border-gray-100 dark:border-gray-100/[0.07] rounded-2xl max-md:gap-2 md:gap-3">

          <div className="w-14 h-14 rounded-full bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center">
            <i className="fa-solid fa-feather-pointed text-indigo-500 dark:text-indigo-400 max-md:text-xl md:text-2xl" />
          </div>

          <h3
            className="text-gray-800 dark:text-gray-100 font-semibold max-md:text-lg md:text-2xl"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            No Blogs Published
          </h3>

          <p className="text-gray-400 dark:text-gray-500 max-md:text-xs md:text-sm text-center max-w-md">
            Start writing and publish your first article on Blogotypo.
          </p>
        </div>
      ) : (
        <>
          {/* ── Blog List ── */}
          <div className="flex flex-col max-md:gap-3 md:gap-4">
            {isSwitching
              ? [...Array(Math.min(itemsPerPage, 5))].map((_, i) => (
                <BlogBoxSkeleton key={i} />
              ))
              : blogs.map((blog) =>
                blog.isBanned ? (
                  <BannedBlogCard
                    key={blog._id}
                    blog={blog}
                    onDelete={handleDelete}
                    deleting={deletingId === blog._id}
                  />
                ) : (
                  <BlogCard
                    key={blog._id}
                    blog={blog}
                    copiedLinkTitle={copiedLinkTitle}
                    setCopiedLinkTitle={setCopiedLinkTitle}
                  />
                )
              )}
          </div>

          {/* ── Pagination ── */}
          {total > itemsPerPage && (
            <UniversalPagination
              currentPage={page}
              totalSize={total}
              itemsPerPage={itemsPerPage}
              onPageChange={(newPage) => {
                setPage(newPage);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          )}
        </>
      )}
    </div>
  );
};

export default MyBlogsPage;