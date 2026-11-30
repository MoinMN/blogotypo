
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  cleanBannedBlogs,
  getBannedBlogsCount,
} from "@actions/admin/blog/cleanBannedBlogs";

const CleanBlogsPage = () => {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [cleaning, setCleaning] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const fetchCount = useCallback(async () => {
    setLoading(true);

    try {
      const response = await getBannedBlogsCount();

      if (response.success) {
        setCount(response.count);
        setError("");
      } else {
        setError("Unable to fetch banned blogs.");
      }
    } catch (err) {
      console.error(err);
      setError("Unable to fetch banned blogs.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCount();
  }, [fetchCount]);

  const handleClean = async () => {
    setShowConfirm(false);
    setCleaning(true);
    setError("");
    setResult(null);

    try {
      const response = await cleanBannedBlogs();

      if (!response.success) {
        setError(response.msg || "Cleanup failed.");
        return;
      }

      setResult(response);
      await fetchCount();
    } catch (err) {
      console.error(err);
      setError("Something went wrong during cleanup.");
    } finally {
      setCleaning(false);
    }
  };

  const resultItems = result
    ? [
      { label: "Blogs deleted", value: result.deletedBlogs, icon: "🗑️" },
      { label: "Images deleted", value: result.deletedImages, icon: "🖼️" },
      { label: "Failed blogs", value: result.failedBlogs, icon: "⚠️" },
      { label: "Failed images", value: result.failedImages, icon: "❌" },
    ]
    : [];

  return (
    <div className="mx-auto w-full min-w-0 max-w-7xl space-y-5 sm:space-y-7">
      {/* Header */}
      <div className="flex min-w-0 flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl montserrat_alternates_font">
              Clean Blogs
            </h1>

            <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700 dark:bg-red-500/15 dark:text-red-400 sm:text-sm">
              {loading ? "..." : count.toLocaleString()}
            </span>
          </div>

          <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500 dark:text-gray-400">
            Manage permanent removal of banned blogs and their associated
            Cloudinary thumbnails.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowConfirm(true)}
          disabled={loading || cleaning || count === 0}
          className="flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          {cleaning ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Cleaning...
            </>
          ) : (
            <>
              <span>🗑️</span>
              Clean All Banned Blogs
            </>
          )}
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5">
        <div className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-5">
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 sm:text-sm">
              Banned blogs waiting for cleanup
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
              {loading ? "—" : count.toLocaleString()}
            </p>
          </div>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xl dark:bg-red-500/15 sm:h-12 sm:w-12">
            🚫
          </div>
        </div>

        <div className="flex min-w-0 items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-5">
          <div className="min-w-0">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 sm:text-sm">
              Blogs deleted in last cleanup
            </p>

            <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
              {result ? result.deletedBlogs.toLocaleString() : "—"}
            </p>
          </div>

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-xl dark:bg-emerald-500/15 sm:h-12 sm:w-12">
            🗑️
          </div>
        </div>
      </div>

      {/* Warning */}
      <div className="flex min-w-0 gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-500/20 dark:bg-amber-500/5 sm:p-5">
        <span className="shrink-0 text-xl">⚠️</span>

        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-300 sm:text-base">
            Permanent deletion
          </h2>

          <p className="mt-1 break-words text-xs leading-6 text-amber-800 dark:text-amber-200/80 sm:text-sm">
            This operation permanently deletes banned blogs and attempts to
            remove their Cloudinary thumbnails. This action cannot be undone.
            Published and reviewing blogs are not affected.
          </p>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="break-words rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </div>
      )}

      {/* Cleanup results */}
      {result && (
        <div className="min-w-0 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/20 dark:bg-emerald-500/5 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-emerald-900 dark:text-emerald-300 sm:text-lg">
              Cleanup completed
            </h2>

            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              {result.deletedBlogs} deleted
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {resultItems.map((item) => (
              <div
                key={item.label}
                className="min-w-0 rounded-xl border border-emerald-200/70 bg-white/70 p-3 dark:border-emerald-500/10 dark:bg-gray-900/40 sm:p-4"
              >
                <div className="flex items-center justify-between gap-1">
                  <p className="break-words text-xs text-gray-600 dark:text-gray-400">
                    {item.label}
                  </p>
                  <span className="shrink-0">{item.icon}</span>
                </div>

                <p className="mt-2 text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                  {item.value.toLocaleString()}
                </p>
              </div>
            ))}
          </div>

          {result.remaining > 0 && (
            <p className="mt-4 break-words text-xs leading-6 text-amber-700 dark:text-amber-400 sm:text-sm">
              {result.remaining} banned blog(s) remain. Some may need another
              cleanup attempt.
            </p>
          )}
        </div>
      )}

      {/* Confirmation modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-sm sm:p-5">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="clean-modal-title"
            className="my-auto w-full max-w-md min-w-0 rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl dark:border-gray-700 dark:bg-gray-900 sm:p-6"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-100 text-xl dark:bg-red-500/15 sm:h-12 sm:w-12 sm:text-2xl">
              🗑️
            </div>

            <h2
              id="clean-modal-title"
              className="mt-4 text-lg font-bold text-gray-900 dark:text-white sm:text-xl"
            >
              Clean all banned blogs?
            </h2>

            <p className="mt-2 break-words text-sm leading-6 text-gray-600 dark:text-gray-400">
              You are about to permanently delete{" "}
              <strong className="text-red-600 dark:text-red-400">
                {count.toLocaleString()} banned blog(s)
              </strong>{" "}
              and their Cloudinary thumbnails where possible. This cannot be
              undone.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-2 sm:flex sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="w-full rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 sm:w-auto sm:py-2.5"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleClean}
                className="w-full rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 sm:w-auto sm:py-2.5"
              >
                Yes, delete permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CleanBlogsPage;
