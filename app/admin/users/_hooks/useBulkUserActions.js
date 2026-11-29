"use client";

import { useState } from "react";
import { useUI } from "@context/UIContext";
import { bulkToggleVerify } from "@actions/admin/user/bulkToggleVerify";
import { bulkDeleteUsers } from "@actions/admin/user/bulkDeleteUsers";
import { bulkBan, bulkUnban } from "@actions/admin/user/bulkUserBan";

const CLOSED_MODAL = { show: false, reason: "", loading: false };

// Toast text + type from a bulk ban/unban server result
const buildBulkResult = (data, countKey, verb) => {
  const done = data?.[countKey] ?? 0;
  const skipped = data?.skippedCount ?? 0;
  const invalid = data?.invalidCount ?? 0;

  const extras = [];
  if (skipped) extras.push(`${skipped} skipped (admin/self)`);
  if (invalid) extras.push(`${invalid} invalid`);

  const base = `${done} user(s) ${verb} successfully!`;

  return {
    type: done === 0 ? "warning" : "success",
    msg: extras.length ? `${base} ${extras.join(", ")}.` : base,
  };
};

export default function useBulkUserActions({
  selectedUsers,
  resetSelection,
  refetch,
}) {
  const { showAlert, showModal } = useUI();
  const [banModal, setBanModal] = useState(CLOSED_MODAL);

  const closeBanModal = () => setBanModal(CLOSED_MODAL);
  const setBanReason = (reason) => setBanModal((prev) => ({ ...prev, reason }));

  const onSuccess = () => {
    refetch();
    resetSelection();
  };

  // Runs a confirmation modal, then the action
  const confirmAndRun = ({ body, actionBtn, variant, run }) =>
    showModal({
      title: "Confirmation",
      body,
      actionBtn,
      actionBtnVariant: variant,
      confirmAction: async () => {
        try {
          await run();
        } catch (error) {
          console.log(error);
          showAlert("Internal Server Error!", "danger");
        }
      },
    });

  const handleBulkVerify = (verified) => {
    if (!selectedUsers.length) return;

    confirmAndRun({
      body: `Do you really want to ${verified ? "verify" : "unverify"} ${
        selectedUsers.length
      } users?`,
      actionBtn: "Confirm",
      variant: verified ? "success" : "warning",
      run: async () => {
        const data = await bulkToggleVerify({
          ids: selectedUsers,
          top_creator: verified,
        });

        if (!data.success) {
          return showAlert(data.msg || "Failed to update users!", "danger");
        }
        showAlert(data.msg || "Users updated successfully!", "success");
        onSuccess();
      },
    });
  };

  const handleBulkBan = (banned) => {
    if (!selectedUsers.length) return;

    // BAN -> ask for a reason first
    if (banned) {
      setBanModal({ show: true, reason: "", loading: false });
      return;
    }

    confirmAndRun({
      body: `Do you really want to unban ${selectedUsers.length} users?`,
      actionBtn: "Unban",
      variant: "success",
      run: async () => {
        const data = await bulkUnban(selectedUsers);

        if (!data.success) {
          return showAlert(data.msg || "Failed to unban users!", "danger");
        }
        const { type, msg } = buildBulkResult(data, "unbannedCount", "unbanned");
        showAlert(msg, type);
        onSuccess();
      },
    });
  };

  // called from the ban reason popup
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
        const { type, msg } = buildBulkResult(data, "bannedCount", "banned");
        showAlert(msg, type);
        closeBanModal();
        onSuccess();
        return;
      }

      showAlert(data.msg || "Failed to ban users!", "danger");
    } catch (error) {
      console.log(error);
      showAlert("Internal Server Error!", "danger");
    }

    setBanModal((prev) => ({ ...prev, loading: false }));
  };

  const handleBulkDelete = () => {
    if (!selectedUsers.length) return;

    confirmAndRun({
      body: `Delete ${selectedUsers.length} selected users?`,
      actionBtn: "Delete",
      variant: "danger",
      run: async () => {
        const data = await bulkDeleteUsers({ ids: selectedUsers });

        if (!data.success) {
          return showAlert(data.msg || "Failed to delete users!", "danger");
        }
        showAlert(data.msg || "Users deleted successfully!", "success");
        onSuccess();
      },
    });
  };

  return {
    handleBulkVerify,
    handleBulkBan,
    handleBulkDelete,
    handleConfirmBan,
    banModal,
    setBanReason,
    closeBanModal,
  };
}