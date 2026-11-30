
"use client";

import { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import ConfirmModal from "@app/admin/_components/ConfirmModal";
import TableSkeleton from "@components/Skeletons/TableSkeleton";
import UniversalPagination from "@components/UniversalPagination";
import useDebounce from "@hooks/useDebounce";
import useListFilters from "@app/admin/blogs/_hooks/useListFilters";
import useReviewList from "../_hooks/useReviewList";
import useReviewActions from "../_hooks/useReviewActions";
import ReviewFilters from "./ReviewFilters";
import ReviewBlogsTable from "./ReviewBlogsTable";
import { REVIEW_DEFAULTS } from "../contants";
import ConfirmReasonModal from "@app/admin/_components/ConfirmReasonModal";
import ReviewBlogsHeader from "./ReviewBlogsHeader";

const ReviewBlogsPage = () => {
  const { filters, updateFilters, resetFilters } = useListFilters(REVIEW_DEFAULTS);

  const { text, banned, category, sort, page, limit } = filters;

  const { blogs, total, loading, initialLoad, refetch } = useReviewList({
    text,
    banned,
    category,
    sort,
    page,
    limit,
  });

  // Search
  const [search, setSearch] = useState(filters.text);
  const debouncedSearch = useDebounce(search, 400);

  const [publishIds, setPublishIds] = useState(null);

  const confirmPublish = async () => {
    if (!publishIds?.length) return;

    const ok = await publish(publishIds);

    if (ok) setPublishIds(null);
  };

  useEffect(() => {
    const next = debouncedSearch.trim();
    if (next !== filters.text) updateFilters({ text: next });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // Selection
  const [selected, setSelected] = useState([]);
  const clearSelection = () => setSelected([]);

  useEffect(() => {
    setSelected((prev) =>
      prev.filter((id) => blogs.some((b) => b._id === id))
    );
  }, [blogs]);

  const allSelected =
    blogs.length > 0 && selected.length === blogs.length;

  const toggle = (id) =>
    setSelected((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );

  const toggleAll = () =>
    setSelected(allSelected ? [] : blogs.map((b) => b._id));

  // Review actions
  const { busy, publish, ban } = useReviewActions({
    refetch,
    clearSelection,
  });

  // Ban modal
  const [banIds, setBanIds] = useState(null);
  const [banReason, setBanReason] = useState("");

  const closeBanModal = () => {
    if (busy) return;
    setBanIds(null);
    setBanReason("");
  };

  const confirmBan = async () => {
    if (!banIds?.length || !banReason.trim()) return;

    const ok = await ban(banIds, banReason.trim());

    if (ok) {
      setBanIds(null);
      setBanReason("");
    }
  };

  // Pagination
  const totalPages = Math.max(1, Math.ceil(total / filters.limit));

  useEffect(() => {
    if (!loading && filters.page > totalPages) {
      updateFilters({ page: totalPages });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, totalPages]);

  const handleClearFilters = () => {
    setSearch("");
    resetFilters(["page", "limit", "sort"]);
  };

  return (
    <div className="space-y-3">
      {/* Header + bulk actions */}
      <ReviewBlogsHeader
        total={total}
        initialLoad={initialLoad}
        selected={selected}
        busy={busy}
        onPublishSelected={() => setPublishIds([...selected])}
        onBanSelected={() => {
          setBanReason("");
          setBanIds([...selected]);
        }}
        onCancelSelection={clearSelection}
      />

      <ReviewFilters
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
          <ReviewBlogsTable
            blogs={blogs}
            page={filters.page}
            limit={filters.limit}
            loading={loading}
            busy={busy}
            selected={selected}
            allSelected={allSelected}
            onToggle={toggle}
            onToggleAll={toggleAll}
            onPublish={(ids) =>
              setPublishIds(Array.isArray(ids) ? [...ids] : [ids])
            }
            onBan={(ids) => {
              setBanReason("");
              setBanIds(Array.isArray(ids) ? [...ids] : [ids]);
            }}
          />

          <UniversalPagination
            currentPage={filters.page}
            totalSize={total}
            itemsPerPage={filters.limit}
            onPageChange={(p) => updateFilters({ page: p })}
          />
        </>
      ) : (
        <div className="flex h-56 justify-center items-center">
          <h3 className="text-3xl md:text-5xl text-center font-semibold text-gray-400 caveat_font">
            Nothing to Review!
          </h3>
        </div>
      )}

      <ConfirmReasonModal
        show={!!banIds?.length}
        title="Ban Blogs"
        count={banIds?.length || 0}
        label="Ban reason"
        placeholder="Enter the reason for banning these blogs..."
        reason={banReason}
        loading={busy}
        confirmText="Ban Blogs"
        loadingText="Banning..."
        confirmVariant="rose"
        onChange={setBanReason}
        onClose={closeBanModal}
        onConfirm={confirmBan}
      />

      <ConfirmModal
        show={!!publishIds?.length}
        title="Publish Blogs"
        message={`Are you sure you want to publish ${publishIds?.length || 0
          } selected blog${publishIds?.length === 1 ? "" : "s"}?`}
        loading={busy}
        confirmText="Publish Blogs"
        loadingText="Publishing..."
        confirmVariant="emerald"
        onClose={() => !busy && setPublishIds(null)}
        onConfirm={confirmPublish}
      />
    </div>
  );
};

export default ReviewBlogsPage;
