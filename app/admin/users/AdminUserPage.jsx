"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Table from "react-bootstrap/Table";
import Form from "react-bootstrap/Form";
import Image from "next/image";
import Link from "next/link";
import {
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import TableSkeleton from "@components/Skeletons/TableSkeleton";
import { formatDateForAdmin, formatShortDateForAdmin } from "@components/FormatDate";
import {
  exportUsersContactsToExcel,
  exportUsersContactsToPDF,
} from "@utils/exportdata";
import { useUI } from "@context/UIContext";
import UniversalPagination from "@components/UniversalPagination";
import { bulkToggleVerify } from "@actions/admin/user/bulkToggleVerify";
import { bulkDeleteUsers } from "@actions/admin/user/bulkDeleteUsers";
import { deleteUser } from "@actions/admin/user/deleteUser";
import { getUsers } from "@actions/admin/user/getUser";
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import Modal from "react-bootstrap/Modal";
import { bulkBan, bulkUnban } from "@actions/admin/user/bulkUserBan";

/* ---------------------------------- */
/* Bulk actions dropdown (⋮)          */
/* ---------------------------------- */
const BulkActionsMenu = ({
  disabled,
  onVerify,
  onUnverify,
  onBan,
  onUnban,
  onDelete,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;

    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const items = [
    {
      label: "Verify",
      icon: "fa-solid fa-circle-check",
      color: "text-emerald-500",
      onClick: onVerify,
    },
    {
      label: "Unverify",
      icon: "fa-solid fa-circle-xmark",
      color: "text-amber-500",
      onClick: onUnverify,
    },
    { divider: true },
    {
      label: "Ban",
      icon: "fa-solid fa-ban",
      color: "text-orange-500",
      onClick: onBan,
    },
    {
      label: "Unban",
      icon: "fa-solid fa-user-check",
      color: "text-sky-500",
      onClick: onUnban,
    },
    { divider: true },
    {
      label: "Delete",
      icon: "fa-solid fa-trash-can",
      color: "text-rose-500",
      onClick: onDelete,
      danger: true,
    },
  ];

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        title={disabled ? "Select users first" : "Bulk actions"}
        className="
          w-9 h-9 rounded-xl
          flex items-center justify-center
          bg-gray-200 dark:bg-gray-100/[0.06]
          text-gray-700 dark:text-gray-200
          hover:bg-gray-300 dark:hover:bg-gray-100/[0.1]
          disabled:opacity-40 disabled:cursor-not-allowed
          transition-all
        "
      >
        <i className="fa-solid fa-ellipsis-vertical" />
      </button>

      {open && (
        <div
          role="menu"
          className="
            absolute right-0 mt-2 w-48 z-50 p-1.5
            rounded-xl
            border border-gray-200 dark:border-gray-100/[0.08]
            bg-white dark:bg-[#0f172a]
            shadow-xl shadow-black/20
          "
        >
          {items.map((item, i) =>
            item.divider ? (
              <div
                key={`d-${i}`}
                className="my-1.5 h-px bg-gray-200 dark:bg-gray-100/[0.08]"
              />
            ) : (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
                className={`
                  w-full flex items-center gap-2.5
                  px-3 py-2 rounded-lg
                  text-sm text-left transition-colors
                  ${item.danger
                    ? "text-rose-500 hover:bg-rose-500/10"
                    : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-100/[0.06]"
                  }
                `}
              >
                <i className={`${item.icon} ${item.color} w-4 text-center`} />
                {item.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
};

const AdminUserPage = () => {
  const { showAlert, showModal } = useUI();

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const queryText = searchParams.get("text") || "";
  const queryPage = Number(searchParams.get("page")) || 1;
  const queryLimit = Number(searchParams.get("limit")) || 10;

  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);

  const [search, setSearch] = useState(queryText);

  const [currentPage, setCurrentPage] = useState(queryPage);

  const [itemsPerPage, setItemsPerPage] = useState(queryLimit);

  const [showSkeleton, setShowSkeleton] = useState(true);

  const [isSearching, setIsSearching] = useState(false);

  // selection
  const [isSelectionMode, setIsSelectionMode] = useState(false);

  const [selectedUsers, setSelectedUsers] = useState([]);

  // ban reason modal
  const [banModal, setBanModal] = useState({
    show: false,
    reason: "",
    loading: false,
  });

  // update user
  const [isUpdating, setIsUpdating] = useState({
    id: "",
    top_creator: false,
  });

  // fetch users
  const fetchUsers = async () => {
    try {
      const result = await getUsers();

      if (result.success) {
        setUsers(result.data || []);
        return;
      }

      showAlert(result.msg || "Failed to fetch users!", "danger");
    } catch (error) {
      console.log("Error while fetching users data:", error);

      showAlert("Internal Server Error!", "danger");
    } finally {
      setShowSkeleton(false);
    }
  };

  // filter users
  useEffect(() => {
    let filtered = [];

    if (!queryText) {
      filtered = users;
    } else {
      filtered = users.filter((user) => {
        const text = queryText.toLowerCase();

        return (
          user?.name?.toLowerCase()?.includes(text) ||
          user?.email?.toLowerCase()?.includes(text) ||
          user?.provider?.toLowerCase()?.includes(text)
        );
      });
    }

    setFilteredUsers(filtered);
  }, [users, queryText]);

  // pagination users
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;

    const end = start + itemsPerPage;

    return filteredUsers.slice(start, end);
  }, [filteredUsers, currentPage, itemsPerPage]);

  // search
  const handleSearch = (e) => {
    e.preventDefault();

    setIsSearching(true);

    const params = new URLSearchParams(searchParams);

    if (search.trim()) {
      params.set("text", search);
    } else {
      params.delete("text");
    }

    params.set("page", 1);
    params.set("limit", itemsPerPage);

    router.push(`${pathname}?${params.toString()}`);

    setCurrentPage(1);

    setTimeout(() => {
      setIsSearching(false);
    }, 300);
  };

  // pagination
  const handlePageChange = (page) => {
    setCurrentPage(page);

    const params = new URLSearchParams(searchParams);

    params.set("page", page);
    params.set("limit", itemsPerPage);

    router.push(`${pathname}?${params.toString()}`);
  };

  // limit
  const handleLimitChange = (e) => {
    const value = Number(e.target.value);

    setItemsPerPage(value);

    setCurrentPage(1);

    const params = new URLSearchParams(searchParams);

    params.set("limit", value);
    params.set("page", 1);

    router.push(`${pathname}?${params.toString()}`);
  };

  // select user
  const handleSelectUser = (id) => {
    setSelectedUsers((prev) =>
      prev.includes(id)
        ? prev.filter((userId) => userId !== id)
        : [...prev, id]
    );
  };

  // select all
  const handleSelectAll = () => {
    const currentIds = paginatedUsers.map((user) => user._id);

    const allSelected = currentIds.every((id) =>
      selectedUsers.includes(id)
    );

    if (allSelected) {
      setSelectedUsers((prev) =>
        prev.filter((id) => !currentIds.includes(id))
      );
    } else {
      setSelectedUsers((prev) => [...new Set([...prev, ...currentIds])]);
    }
  };

  // exit selection mode
  const resetSelection = () => {
    setSelectedUsers([]);
    setIsSelectionMode(false);
  };

  // bulk verify
  const handleBulkVerify = async (verified) => {
    if (!selectedUsers.length) return;

    showModal({
      title: "Confirmation",

      body: `Do you really want to ${verified ? "verify" : "unverify"
        } ${selectedUsers.length} users?`,

      actionBtn: "Confirm",

      actionBtnVariant: verified ? "success" : "warning",

      confirmAction: async () => {
        try {
          const data = await bulkToggleVerify({
            ids: selectedUsers,
            top_creator: verified,
          });

          if (data.success) {
            showAlert(
              data.msg || "Users updated successfully!",
              "success"
            );

            fetchUsers();
            resetSelection();

            return;
          }

          showAlert(data.msg || "Failed to update users!", "danger");
        } catch (error) {
          console.log(error);

          showAlert("Internal Server Error!", "danger");
        }
      },
    });
  };

  // helper: builds the toast message from the server result
  const buildBulkResult = (data, countKey, verb) => {
    const done = data?.[countKey] ?? 0;
    const skipped = data?.skippedCount ?? 0;
    const invalid = data?.invalidCount ?? 0;

    const extras = [];
    if (skipped) extras.push(`${skipped} skipped (admin/self)`);
    if (invalid) extras.push(`${invalid} invalid`);

    const base = `${done} user(s) ${verb} successfully!`;

    return {
      // nothing changed -> warning instead of success
      type: done === 0 ? "warning" : "success",
      msg: extras.length ? `${base} ${extras.join(", ")}.` : base,
    };
  };

  // bulk ban / unban
  const handleBulkBan = (banned) => {
    if (!selectedUsers.length) return;

    // BAN -> open the reason popup
    if (banned) {
      setBanModal({ show: true, reason: "", loading: false });
      return;
    }

    // UNBAN -> normal confirmation
    showModal({
      title: "Confirmation",
      body: `Do you really want to unban ${selectedUsers.length} users?`,
      actionBtn: "Unban",
      actionBtnVariant: "success",
      confirmAction: async () => {
        try {
          const data = await bulkUnban(selectedUsers);

          if (data.success) {
            const { type, msg } = buildBulkResult(
              data,
              "unbannedCount",
              "unbanned"
            );

            showAlert(msg, type);
            fetchUsers();
            resetSelection();
            return;
          }

          showAlert(data.msg || "Failed to unban users!", "danger");
        } catch (error) {
          console.log(error);
          showAlert("Internal Server Error!", "danger");
        }
      },
    });
  };

  // confirm ban (called from the reason popup)
  const handleConfirmBan = async () => {
    const reason = banModal.reason.trim();

    if (!reason) {
      showAlert("Please enter a ban reason!", "warning");
      return;
    }

    setBanModal((prev) => ({ ...prev, loading: true }));

    try {
      const data = await bulkBan(selectedUsers, reason);

      if (data.success) {
        const { type, msg } = buildBulkResult(
          data,
          "bannedCount",
          "banned"
        );

        showAlert(msg, type);
        setBanModal({ show: false, reason: "", loading: false });
        fetchUsers();
        resetSelection();
        return;
      }

      showAlert(data.msg || "Failed to ban users!", "danger");
    } catch (error) {
      console.log(error);
      showAlert("Internal Server Error!", "danger");
    }

    setBanModal((prev) => ({ ...prev, loading: false }));
  };

  // bulk delete
  const handleBulkDelete = () => {
    if (!selectedUsers.length) return;

    showModal({
      title: "Confirmation",

      body: `Delete ${selectedUsers.length} selected users?`,

      actionBtn: "Delete",

      actionBtnVariant: "danger",

      confirmAction: async () => {
        try {
          const data = await bulkDeleteUsers({
            ids: selectedUsers,
          });

          if (data.success) {
            showAlert(
              data.msg || "Users deleted successfully!",
              "success"
            );

            setUsers((prev) =>
              prev.filter((user) => !selectedUsers.includes(user._id))
            );

            resetSelection();

            return;
          }

          showAlert(data.msg || "Failed to delete users!", "danger");
        } catch (error) {
          console.log(error);

          showAlert("Internal Server Error!", "danger");
        }
      },
    });
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3
            className="
              text-2xl md:text-3xl
              font-bold
              text-gray-900 dark:text-gray-100
              montserrat_alternates_font
            "
          >
            Users
          </h3>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage users, exports and bulk actions
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* export */}
          <div
            className="
              flex items-center overflow-hidden
              rounded-xl
              border border-gray-200 dark:border-gray-100/[0.08]
            "
          >
            <button
              onClick={() =>
                exportUsersContactsToExcel(
                  users,
                  "blogotypo_users",
                  "Blogotypo Users"
                )
              }
              className="
                px-3 py-2 text-sm
                bg-gray-100 dark:bg-[#0f172a]
                text-gray-700 dark:text-gray-200
                hover:bg-gray-200 dark:hover:bg-gray-100/[0.06]
                transition-all
              "
            >
              Excel
            </button>

            <div className="w-px h-5 bg-gray-200 dark:bg-gray-100/[0.08]" />

            <button
              onClick={() =>
                exportUsersContactsToPDF(users, "blogotypo_users")
              }
              className="
                px-3 py-2 text-sm
                bg-gray-100 dark:bg-[#0f172a]
                text-gray-700 dark:text-gray-200
                hover:bg-gray-200 dark:hover:bg-gray-100/[0.06]
                transition-all
              "
            >
              PDF
            </button>
          </div>

          {/* selection */}
          {!isSelectionMode ? (
            <button
              onClick={() => setIsSelectionMode(true)}
              className="
                px-3 py-2 rounded-xl
                bg-indigo-600 hover:bg-indigo-500
                text-gray-100 text-sm font-medium
                transition-all
              "
            >
              Select
            </button>
          ) : (
            <>
              <span
                className="
                  px-3 py-2 rounded-xl
                  bg-indigo-500/10
                  text-indigo-600 dark:text-indigo-300
                  text-sm font-medium
                "
              >
                {selectedUsers.length} selected
              </span>

              <BulkActionsMenu
                disabled={selectedUsers.length === 0}
                onVerify={() => handleBulkVerify(true)}
                onUnverify={() => handleBulkVerify(false)}
                onBan={() => handleBulkBan(true)}
                onUnban={() => handleBulkBan(false)}
                onDelete={handleBulkDelete}
              />

              <button
                onClick={resetSelection}
                className="
                  px-3 py-2 rounded-xl
                  bg-gray-200 dark:bg-gray-100/[0.06]
                  text-gray-700 dark:text-gray-200
                  text-sm font-medium
                "
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>

      {/* Search */}
      <form
        onSubmit={handleSearch}
        className="
          flex flex-col md:flex-row gap-2
        "
      >
        <div
          className="
            flex-1 flex items-center gap-2
            px-3 py-2 rounded-2xl
            border border-gray-200 dark:border-gray-100/[0.08]
            bg-gray-100 dark:bg-[#0f172a]
          "
        >
          <i className="fa-solid fa-magnifying-glass text-gray-400 text-sm" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email or provider..."
            className="
              w-full bg-transparent outline-none
              text-sm
              text-gray-800 dark:text-gray-100
              placeholder:text-gray-400 dark:placeholder:text-gray-500
            "
          />
        </div>

        <div className="flex items-center gap-2">
          {/* limit */}
          <select
            value={itemsPerPage}
            onChange={handleLimitChange}
            className="
              px-3 py-2 rounded-2xl
              border border-gray-200 dark:border-gray-100/[0.08]
              bg-gray-100 dark:bg-[#0f172a]
              text-sm
              text-gray-700 dark:text-gray-200
              outline-none
            "
          >
            {[10, 20, 30, 40, 50, 100].map((num) => (
              <option
                key={num}
                value={num}
                className="bg-gray-100 dark:bg-[#0f172a] text-gray-800 dark:text-gray-200"
              >
                {num}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={isSearching}
            className="
              px-4 py-2 rounded-2xl
              bg-indigo-600 hover:bg-indigo-500
              disabled:opacity-50
              text-gray-100 text-sm font-medium
              transition-all
            "
          >
            {isSearching ? "Searching..." : "Search"}
          </button>
        </div>
      </form>

      {/* Table */}
      {showSkeleton ? (
        <TableSkeleton />
      ) : paginatedUsers?.length ? (
        <>
          <div
            className="
              overflow-hidden rounded-3xl
              border border-gray-200 dark:border-gray-100/[0.08]
              bg-gray-100 dark:!bg-[#0f172a]
            "
          >
            <Table
              responsive="xl"
              hover
              className="
                mb-0 align-middle text-sm
                !bg-transparent
                text-gray-700 dark:text-gray-200
              "
            >
              <thead
                className="
                  !bg-gray-100 dark:!bg-[#0f172a]
                  border-b border-gray-200 dark:border-gray-100/[0.06]
                "
              >
                <tr className="!bg-gray-100 dark:!bg-[#0f172a]">
                  <th className="px-3 py-2 text-center !bg-gray-100 dark:!bg-[#0f172a] !text-gray-700 dark:!text-gray-300 font-semibold">
                    {isSelectionMode ? (
                      <Form.Check
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={paginatedUsers.every((user) =>
                          selectedUsers.includes(user._id)
                        )}
                      />
                    ) : (
                      "Sr"
                    )}
                  </th>

                  <th className="px-3 py-2 !bg-gray-100 dark:!bg-[#0f172a] !text-gray-700 dark:!text-gray-300 font-semibold">
                    Profile
                  </th>

                  <th className="px-3 py-2 !bg-gray-100 dark:!bg-[#0f172a] !text-gray-700 dark:!text-gray-300 font-semibold">
                    Name
                  </th>

                  <th className="px-3 py-2 !bg-gray-100 dark:!bg-[#0f172a] !text-gray-700 dark:!text-gray-300 font-semibold">
                    Email
                  </th>

                  <th className="px-3 py-2 !bg-gray-100 dark:!bg-[#0f172a] !text-gray-700 dark:!text-gray-300 font-semibold">
                    Provider
                  </th>

                  <th className="px-3 py-2 !bg-gray-100 dark:!bg-[#0f172a] !text-gray-700 dark:!text-gray-300 font-semibold">
                    Verified
                  </th>

                  <th className="px-3 py-2 !bg-gray-100 dark:!bg-[#0f172a] !text-gray-700 dark:!text-gray-300 font-semibold">
                    Banned
                  </th>

                  <th className="px-3 py-2 !bg-gray-100 dark:!bg-[#0f172a] !text-gray-700 dark:!text-gray-300 font-semibold">
                    Created
                  </th>
                </tr>
              </thead>

              <tbody className="!bg-gray-100 dark:!bg-[#0f172a]">
                {paginatedUsers?.map((user, index) => (
                  <tr
                    key={user?._id}
                    className="
                      !bg-gray-100 dark:!bg-[#0f172a]
                      border-b border-gray-200 dark:border-gray-100/[0.05]
                      hover:!bg-gray-200 dark:hover:!bg-gray-100/[0.04]
                      transition-all
                    "
                  >
                    <td className="px-3 py-2 text-center !bg-transparent !text-gray-700 dark:!text-gray-300">
                      {isSelectionMode ? (
                        <Form.Check
                          type="checkbox"
                          checked={selectedUsers.includes(user._id)}
                          onChange={() => handleSelectUser(user._id)}
                        />
                      ) : (
                        index + 1 + (currentPage - 1) * itemsPerPage
                      )}
                    </td>

                    <td className="px-3 py-2 !bg-transparent">
                      <Image
                        src={user?.image}
                        width={52}
                        height={52}
                        alt="User"
                        className="
                          rounded-xl
                          object-cover
                          border border-gray-200 dark:border-gray-100/[0.08]
                        "
                      />
                    </td>

                    <td className="px-3 py-2 !bg-transparent !text-gray-800 dark:!text-gray-100">
                      <div className="font-medium">{user?.name}</div>
                    </td>

                    <td className="px-3 py-2 !bg-transparent">
                      <Link
                        href={`mailto:${user?.email}`}
                        target="_blank"
                        className="
                          no-underline
                          text-indigo-600 dark:text-indigo-300
                          hover:underline
                          text-sm
                        "
                      >
                        {user?.email}
                      </Link>
                    </td>

                    <td className="px-3 py-2 capitalize !bg-transparent !text-gray-700 dark:!text-gray-300">
                      {user?.provider}
                    </td>

                    <td className="px-3 py-2 !bg-transparent">
                      {user?.top_creator ? (
                        <span
                          className="
                              inline-flex items-center
                              px-2 py-1 rounded-lg
                              bg-emerald-100 dark:bg-emerald-500/10
                              text-emerald-600 dark:text-emerald-400
                              text-[11px] font-medium
                            "
                        >
                          Verified
                        </span>
                      ) : (
                        <span
                          className="
                              inline-flex items-center
                              px-2 py-1 rounded-lg
                              bg-rose-100 dark:bg-rose-500/10
                              text-rose-600 dark:text-rose-400
                              text-[11px] font-medium
                            "
                        >
                          Unverified
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-2 !bg-transparent">
                      {user?.isBanned ? (
                        <OverlayTrigger
                          placement="top"
                          trigger={["hover", "focus"]}
                          container={document.body}
                          overlay={
                            <Tooltip>
                              <div className="text-start">
                                <div>
                                  <strong>Reason:</strong>{" "}
                                  {user?.banReason || "N/A"}
                                </div>
                                <div>
                                  <strong>Banned By:</strong>{" "}
                                  {user?.bannedBy?.email || "N/A"}
                                </div>
                                <div>
                                  <strong>Banned At:</strong>{" "}
                                  {user?.bannedAt
                                    ? formatShortDateForAdmin(user.bannedAt)
                                    : "N/A"}
                                </div>
                              </div>
                            </Tooltip>
                          }
                        >
                          <span
                            className="
                              inline-flex items-center gap-1.5
                              px-2 py-1 rounded-lg
                              bg-rose-100 dark:bg-rose-500/10
                              text-rose-600 dark:text-rose-400
                              text-[11px] font-medium cursor-pointer
                            "
                            tabIndex={0}
                          >
                            Banned
                            <i className="bi bi-info-circle text-[13px]" />
                          </span>
                        </OverlayTrigger>
                      ) : (
                        <span
                          className="
                            inline-flex items-center
                            px-2 py-1 rounded-lg
                            bg-emerald-100 dark:bg-emerald-500/10
                            text-emerald-600 dark:text-emerald-400
                            text-[11px] font-medium
                          "
                        >
                          false
                        </span>
                      )}
                    </td>

                    <td className="px-3 py-2 whitespace-nowrap !bg-transparent !text-gray-700 dark:!text-gray-300">
                      {formatDateForAdmin(user?.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>

          {/* Pagination */}
          <UniversalPagination
            currentPage={currentPage}
            totalSize={filteredUsers.length}
            itemsPerPage={itemsPerPage}
            onPageChange={handlePageChange}
          />
        </>
      ) : (
        <div className="flex h-56 justify-center items-center">
          <h3
            className="
              text-3xl md:text-5xl
              text-center font-semibold
              text-gray-400
              caveat_font
            "
          >
            No Users Found!
          </h3>
        </div>
      )}

      {/* Ban reason modal */}
      <Modal
        show={banModal.show}
        onHide={() => !banModal.loading && setBanModal({ show: false, reason: "", loading: false })}
        centered
        contentClassName="!rounded-2xl !border !border-gray-200 dark:!border-gray-100/[0.08] !bg-white dark:!bg-[#0f172a]"
      >
        <Modal.Header
          closeButton
          closeVariant="white"
          className="!border-b !border-gray-200 dark:!border-gray-100/[0.08]"
        >
          <Modal.Title className="!text-lg !font-semibold text-gray-900 dark:text-gray-100">
            Ban {selectedUsers.length} user{selectedUsers.length > 1 ? "s" : ""}
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Ban reason <span className="text-rose-500">*</span>
          </label>

          <textarea
            rows={4}
            autoFocus
            value={banModal.reason}
            onChange={(e) =>
              setBanModal((prev) => ({ ...prev, reason: e.target.value }))
            }
            maxLength={300}
            placeholder="e.g. Spam, abusive content, fake account..."
            className="
              w-full px-3 py-2 rounded-xl resize-none outline-none
              border border-gray-200 dark:border-gray-100/[0.08]
              bg-gray-100 dark:bg-[#0b1220]
              text-sm text-gray-800 dark:text-gray-100
              placeholder:text-gray-400 dark:placeholder:text-gray-500
              focus:border-indigo-500
            "
          />

          <div className="text-right text-xs text-gray-400 mt-1">
            {banModal.reason.length}/300
          </div>
        </Modal.Body>

        <Modal.Footer className="!border-t !border-gray-200 dark:!border-gray-100/[0.08] gap-2">
          <button
            type="button"
            disabled={banModal.loading}
            onClick={() =>
              setBanModal({ show: false, reason: "", loading: false })
            }
            className="px-3 py-2 rounded-xl bg-gray-200 dark:bg-gray-100/[0.06] text-gray-700 dark:text-gray-200 text-sm font-medium"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleConfirmBan}
            disabled={banModal.loading || !banModal.reason.trim()}
            className="px-3 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 disabled:opacity-40 text-gray-100 text-sm font-medium transition-all"
          >
            {banModal.loading ? "Banning..." : "Ban Users"}
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default AdminUserPage;