"use client";

import { useEffect, useMemo, useState } from "react";

import TableSkeleton from "@components/Skeletons/TableSkeleton";
import UniversalPagination from "@components/UniversalPagination";
import {
  exportUsersContactsToExcel,
  exportUsersContactsToPDF,
} from "@utils/exportdata";
import useDebounce from "@hooks/useDebounce";
import useContacts from "../_hooks/useContacts";
import useListFilters from "../../blogs/_hooks/useListFilters";
import { CONTACT_DEFAULTS } from "../contants";
import useListSelection from "../../blogs/_hooks/useListSelection";
import useContactActions from "../_hooks/useContactActions";
import ContactsSearchBar from "./ContactsSearchBar";
import ContactsTable from "./ContactsTable";
import ContactsHeader from "./ContactsHeader";

const EXPORT_NAME = "blogotypo_contacts";
const EXPORT_TITLE = "Blogotypo Contacts";

const AdminContactPage = () => {
  const { filters, updateFilters } = useListFilters(CONTACT_DEFAULTS);
  const { contacts, loading, refetch } = useContacts();

  // debounced search: type freely, the URL updates after 400ms
  const [search, setSearch] = useState(filters.text);
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    const next = debouncedSearch.trim();
    if (next !== filters.text) updateFilters({ text: next });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  // search + pagination happen in the browser (contacts are few)
  const filteredContacts = useMemo(() => {
    const text = filters.text.toLowerCase();
    if (!text) return contacts;

    return contacts.filter(
      (c) =>
        c?.name?.toLowerCase().includes(text) ||
        c?.email?.toLowerCase().includes(text) ||
        c?.subject?.toLowerCase().includes(text) ||
        c?.message?.toLowerCase().includes(text)
    );
  }, [contacts, filters.text]);

  const paginatedContacts = useMemo(() => {
    const start = (filters.page - 1) * filters.limit;
    return filteredContacts.slice(start, start + filters.limit);
  }, [filteredContacts, filters.page, filters.limit]);

  // if the current page no longer exists (e.g. after deleting the last
  // contacts on it), jump back to the last valid page
  const totalPages = Math.max(
    1,
    Math.ceil(filteredContacts.length / filters.limit)
  );
  useEffect(() => {
    if (!loading && filters.page > totalPages) {
      updateFilters({ page: totalPages });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, totalPages]);

  // selection + delete actions
  const selection = useListSelection(paginatedContacts);
  const { handleDelete, handleBulkDelete } = useContactActions({
    selectedContacts: selection.selected,
    resetSelection: selection.reset,
    refetch,
  });

  return (
    <div className="space-y-3">
      <ContactsHeader
        onExportExcel={() =>
          exportUsersContactsToExcel(filteredContacts, EXPORT_NAME, EXPORT_TITLE)
        }
        onExportPDF={() =>
          exportUsersContactsToPDF(filteredContacts, EXPORT_NAME, EXPORT_TITLE)
        }
        isSelectionMode={selection.isSelectionMode}
        selectedCount={selection.selected.length}
        onStartSelection={selection.startSelection}
        onCancelSelection={selection.reset}
        onBulkDelete={handleBulkDelete}
      />

      <ContactsSearchBar
        search={search}
        onSearchChange={setSearch}
        limit={filters.limit}
        onLimitChange={(limit) => updateFilters({ limit })}
      />

      {loading ? (
        <TableSkeleton />
      ) : paginatedContacts.length ? (
        <>
          <ContactsTable
            contacts={paginatedContacts}
            page={filters.page}
            limit={filters.limit}
            isSelectionMode={selection.isSelectionMode}
            selectedContacts={selection.selected}
            allSelected={selection.allSelected}
            onSelect={selection.toggle}
            onSelectAll={selection.toggleAll}
            onDelete={handleDelete}
          />

          <UniversalPagination
            currentPage={filters.page}
            totalSize={filteredContacts.length}
            itemsPerPage={filters.limit}
            onPageChange={(page) => updateFilters({ page })}
          />
        </>
      ) : (
        <div className="flex h-56 justify-center items-center">
          <h3 className="text-3xl md:text-5xl text-center font-semibold text-gray-400 caveat_font">
            No Contacts Found!
          </h3>
        </div>
      )}
    </div>
  );
};

export default AdminContactPage;