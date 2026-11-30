"use client";

const exportBtn = `
  px-3 py-2 text-sm bg-gray-100 dark:bg-[#0f172a]
  text-gray-700 dark:text-gray-200
  hover:bg-gray-200 dark:hover:bg-gray-100/[0.06]
  disabled:opacity-50 transition-all
`;

const BlogsHeader = ({
  exporting,
  onExport,
  isSelectionMode,
  selectedCount,
  total,
  onStartSelection,
  onCancelSelection,
  onBulkDelete,
}) => (
  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
    <div>
      <div className="flex items-center gap-3">
        <h3 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 montserrat_alternates_font">
          Blogs
        </h3>

        <span className="px-3 py-1 rounded-full text-sm font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300">
          {total}
        </span>
      </div>

      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
        Manage blogs, exports and bulk actions
      </p>
    </div>

    <div className="flex flex-wrap items-center gap-2">
      {/* export (respects the current filters) */}
      <div className="flex items-center overflow-hidden rounded-xl border border-gray-200 dark:border-gray-100/[0.08]">
        <button disabled={exporting} onClick={() => onExport("excel")} className={exportBtn}>
          {exporting ? "Exporting..." : "Excel"}
        </button>

        <div className="w-px h-5 bg-gray-200 dark:bg-gray-100/[0.08]" />

        <button disabled={exporting} onClick={() => onExport("pdf")} className={exportBtn}>
          PDF
        </button>
      </div>

      {/* selection */}
      {!isSelectionMode ? (
        <button
          onClick={onStartSelection}
          className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-gray-100 text-sm font-medium transition-all"
        >
          Select
        </button>
      ) : (
        <>
          <button
            onClick={onBulkDelete}
            disabled={selectedCount === 0}
            className="px-3 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-40 text-gray-100 text-sm font-medium transition-all"
          >
            Delete ({selectedCount})
          </button>

          <button
            onClick={onCancelSelection}
            className="px-3 py-2 rounded-xl bg-gray-200 dark:bg-gray-100/[0.06] text-gray-700 dark:text-gray-200 text-sm font-medium"
          >
            Cancel
          </button>
        </>
      )}
    </div>
  </div>
);

export default BlogsHeader;