"use client";

import { useEffect, useState } from "react";
import TableSkeleton from "@components/Skeletons/TableSkeleton";
import UniversalPagination from "@components/UniversalPagination";
import { useUI } from "@context/UIContext";
import {
  exportUsersContactsToExcel,
  exportUsersContactsToPDF,
} from "@utils/exportdata";
import useUserFilters from "../_hooks/useUserFilters";
import useUsers from "../_hooks/useUsers";
import useUserSelection from "../_hooks/useUserSelection";
import useBulkUserActions from "../_hooks/useBulkUserActions";
import useDebounce from "@hooks/useDebounce";
import { getUsersForExport } from "@actions/admin/user/getUsersForExport";
import UsersHeader from "./UsersHeader";
import UsersFilters from "./UsersFilters";
import UsersTable from "./UsersTable";
import ConfirmReasonModal from "@app/admin/_components/ConfirmReasonModal";


const AdminUserPage = () => {
  const { showAlert } = useUI();

  // URL <-> filters, and the server-paginated data
  const { filters, updateFilters, resetFilters } = useUserFilters();
  const { users, total, loading, initialLoad, refetch } = useUsers(filters);

  // debounced search: type freely, the URL (and fetch) updates after 400ms
  const [search, setSearch] = useState(filters.text);
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    const next = debouncedSearch.trim();
    if (next !== filters.text) updateFilters({ text: next });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // selection + bulk actions
  const selection = useUserSelection(users);
  const bulk = useBulkUserActions({
    selectedUsers: selection.selected,
    resetSelection: selection.reset,
    refetch,
  });

  // if the current page no longer exists (e.g. after deleting the last
  // users on it), jump back to the last valid page
  const totalPages = Math.max(1, Math.ceil(total / filters.limit));
  useEffect(() => {
    if (!loading && filters.page > totalPages) {
      updateFilters({ page: totalPages });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, totalPages]);

  // export: every user matching the current filters, not just this page
  const [exporting, setExporting] = useState(false);

  const handleExport = async (type) => {
    setExporting(true);

    try {
      const result = await getUsersForExport(filters);

      if (!result.success) {
        showAlert(result.msg || "Failed to export users!", "danger");
        return;
      }
      if (!result.data.length) {
        showAlert("No users to export!", "warning");
        return;
      }

      if (type === "excel") {
        exportUsersContactsToExcel(
          result.data,
          "blogotypo_users",
          "Blogotypo Users"
        );
      } else {
        exportUsersContactsToPDF(result.data, "blogotypo_users");
      }
    } catch (error) {
      console.log(error);
      showAlert("Internal Server Error!", "danger");
    } finally {
      setExporting(false);
    }
  };

  const handleClearFilters = () => {
    setSearch("");
    resetFilters();
  };

  return (
    <div className="space-y-3">
      <UsersHeader
        exporting={exporting}
        onExport={handleExport}
        isSelectionMode={selection.isSelectionMode}
        selectedCount={selection.selected.length}
        onStartSelection={selection.startSelection}
        onCancelSelection={selection.reset}
        bulk={bulk}
      />

      <UsersFilters
        search={search}
        onSearchChange={setSearch}
        filters={filters}
        onChange={updateFilters}
        onReset={handleClearFilters}
        loading={loading && !initialLoad}
      />

      {initialLoad ? (
        <TableSkeleton />
      ) : users.length ? (
        <>
          <UsersTable
            users={users}
            page={filters.page}
            limit={filters.limit}
            loading={loading}
            isSelectionMode={selection.isSelectionMode}
            selectedUsers={selection.selected}
            allSelected={selection.allSelected}
            onSelect={selection.toggle}
            onSelectAll={selection.toggleAll}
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
            No Users Found!
          </h3>
        </div>
      )}

      <ConfirmReasonModal
        show={bulk.banModal.show}
        title="Ban Users"
        count={selection.selected.length}
        label="Ban reason"
        placeholder="e.g. Spam, abusive content, fake account..."
        reason={bulk.banModal.reason}
        loading={bulk.banModal.loading}
        confirmText="Ban Users"
        loadingText="Banning..."
        confirmVariant="rose"
        onChange={bulk.setBanReason}
        onClose={bulk.closeBanModal}
        onConfirm={bulk.handleConfirmBan}
      />
    </div>
  );
};

export default AdminUserPage;