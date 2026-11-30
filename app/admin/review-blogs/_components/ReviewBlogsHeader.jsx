"use client";

const ReviewBlogsHeader = ({
  total,
  initialLoad,
  selected,
  busy,
  onPublishSelected,
  onBanSelected,
  onCancelSelection,
}) => (
  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
    <div>
      <div className="flex items-center gap-3">
        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 montserrat_alternates_font">
          Review Blogs
        </h3>

        <span className="px-3 py-1 rounded-full text-sm font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
          {initialLoad ? "..." : total}
        </span>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
        Manage blogs, approvals and bulk actions
      </p>
    </div>

    {selected.length > 0 && (
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
          {selected.length} selected
        </span>

        <button
          type="button"
          disabled={busy}
          onClick={onPublishSelected}
          className="px-3 py-2 rounded-xl bg-green-600 hover:bg-green-500 text-white text-sm font-medium transition-all disabled:opacity-50"
        >
          Publish
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onBanSelected}
          className="px-3 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-sm font-medium transition-all disabled:opacity-50"
        >
          Ban
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={onCancelSelection}
          className="px-3 py-2 rounded-xl bg-gray-200 dark:bg-gray-100/[0.06] text-gray-700 dark:text-gray-200 text-sm font-medium transition-all"
        >
          Cancel
        </button>
      </div>
    )}
  </div>
);

export default ReviewBlogsHeader;