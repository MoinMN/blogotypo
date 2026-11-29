"use client";

const exportBtn =
  "px-3 py-2 text-sm bg-gray-100 dark:bg-[#0f172a] text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-100/[0.06] transition-all";

const ContactsHeader = ({
  onExportExcel,
  onExportPDF,
  isSelectionMode,
  selectedCount,
  onStartSelection,
  onCancelSelection,
  onBulkDelete,
}) => (
  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
    <div>
      <h3 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 montserrat_alternates_font">
        Contact Requests
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
        Manage contact requests, exports and bulk actions
      </p>
    </div>

    <div className="flex flex-wrap items-center gap-2">
      {/* export */}
      <div className="flex items-center overflow-hidden rounded-xl border border-gray-200 dark:border-gray-100/[0.08]">
        <button onClick={onExportExcel} className={exportBtn}>
          Excel
        </button>

        <div className="w-px h-5 bg-gray-200 dark:bg-gray-100/[0.08]" />

        <button onClick={onExportPDF} className={exportBtn}>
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

export default ContactsHeader;