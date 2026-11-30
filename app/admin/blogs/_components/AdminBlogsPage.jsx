"use client";

import { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

import TableSkeleton from "@components/Skeletons/TableSkeleton";
import UniversalPagination from "@components/UniversalPagination";
import { useUI } from "@context/UIContext";
import { exportBlogsToExcel, exportBlogsToPDF } from "@utils/exportdata";
import { getBlogs } from "@actions/admin/blog/getBlogs";
import { getBlogsForExport } from "@actions/admin/blog/getBlogsForExport";
import useListFilters from "../_hooks/useListFilters";
import usePagedList from "../_hooks/usePagedList";
import useBlogModerationFilters from "../_hooks/useBlogModerationFilters";
import useDebounce from "@hooks/useDebounce";
import useListSelection from "../_hooks/useListSelection";
import useBlogActions from "../_hooks/useBlogActions";
import BlogsHeader from "./BlogsHeader";
import BlogsFilters from "./BlogsFilters";
import BlogsTable from "./BlogsTable";
import { BLOG_DEFAULTS } from "../contants";

const AdminBlogsPage = () => {
  const { showAlert } = useUI();

  // URL <-> filters (what the UI and the URL use)
  const { filters, updateFilters, resetFilters } = useListFilters(BLOG_DEFAULTS);

  // What the server gets: blogBanned -> isBanned (true/false),
  // moderation -> moderationStatus
  const queryFilters = useBlogModerationFilters(filters);

  // server-paginated data (ONE call, with the converted filters)
  const {
    items: blogs,
    total,
    loading,
    initialLoad,
    refetch,
  } = usePagedList(getBlogs, queryFilters, "blogs");

  // debounced search: type freely, the URL (and fetch) updates after 400ms
  const [search, setSearch] = useState(filters.text);
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    const next = debouncedSearch.trim();
    if (next !== filters.text) updateFilters({ text: next });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // selection + delete actions
  const selection = useListSelection(blogs);
  const { handleDelete, handleBulkDelete } = useBlogActions({
    selectedBlogs: selection.selected,
    resetSelection: selection.reset,
    refetch,
  });

  // if the current page no longer exists (e.g. after deleting the last
  // blogs on it), jump back to the last valid page
  const totalPages = Math.max(1, Math.ceil(total / filters.limit));
  useEffect(() => {
    if (!loading && filters.page > totalPages) {
      updateFilters({ page: totalPages });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, totalPages]);

  // export: every blog matching the current filters, not just this page
  const [exporting, setExporting] = useState(false);

  const handleExport = async (type) => {
    setExporting(true);

    try {
      const result = await getBlogsForExport(queryFilters);

      if (!result.success) {
        showAlert(result.msg || "Failed to export blogs!", "danger");
        return;
      }
      if (!result.data.length) {
        showAlert("No blogs to export!", "warning");
        return;
      }

      if (type === "excel") exportBlogsToExcel(result.data, "blogotypo_blogs");
      else exportBlogsToPDF(result.data, "blogotypo_blogs");
    } catch (error) {
      console.error(error);
      showAlert("Internal Server Error!", "danger");
    } finally {
      setExporting(false);
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    resetFilters(["page", "limit", "sort"]);
  };

  return (
    <div className="space-y-3">
      <BlogsHeader
        total={total}
        exporting={exporting}
        onExport={handleExport}
        isSelectionMode={selection.isSelectionMode}
        selectedCount={selection.selected.length}
        onStartSelection={selection.startSelection}
        onCancelSelection={selection.reset}
        onBulkDelete={handleBulkDelete}
      />

      <BlogsFilters
        search={search}
        onSearchChange={setSearch}
        filters={filters}
        onChange={updateFilters}
        onReset={handleClearFilters}
        loading={loading && !initialLoad}
      />

      {initialLoad ? (
        <TableSkeleton />
      ) : blogs.length ? (
        <>
          <BlogsTable
            blogs={blogs}
            page={filters.page}
            limit={filters.limit}
            loading={loading}
            isSelectionMode={selection.isSelectionMode}
            selectedBlogs={selection.selected}
            allSelected={selection.allSelected}
            onSelect={selection.toggle}
            onSelectAll={selection.toggleAll}
            onDelete={handleDelete}
          />

          <UniversalPagination
            currentPage={filters.page}
            totalSize={total}
            itemsPerPage={filters.limit}
            onPageChange={(page) => updateFilters({ page })}
          />
        </>
      ) : (
        <div className="flex h-56 justify-center items-center">
          <h3 className="text-3xl md:text-5xl text-center font-semibold text-gray-400 caveat_font">
            No Blogs Found!
          </h3>
        </div>
      )}
    </div>
  );
};

export default AdminBlogsPage;