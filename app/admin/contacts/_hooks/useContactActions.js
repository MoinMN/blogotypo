"use client";

import { useUI } from "@context/UIContext";
import { deleteContact } from "@actions/admin/contact/deleteContact";

export default function useContactActions({
  selectedContacts,
  resetSelection,
  refetch,
}) {
  const { showAlert, showModal } = useUI();

  const handleDelete = (contactId) => {
    if (!contactId) return;

    showModal({
      title: "Confirmation",
      body: "Do you really want to delete this contact?",
      actionBtn: "Delete",
      actionBtnVariant: "danger",
      confirmAction: async () => {
        try {
          const result = await deleteContact(contactId);

          if (result.success) {
            showAlert(result.msg || "Contact deleted successfully!", "success");
            refetch();
            return;
          }

          showAlert(result.msg || "Failed to delete contact!", "danger");
        } catch (error) {
          console.error("Error while deleting contact:", error);
          showAlert("Internal Server Error!", "danger");
        }
      },
    });
  };

  const handleBulkDelete = () => {
    if (selectedContacts.length === 0) return;

    showModal({
      title: "Confirmation",
      body: `Delete ${selectedContacts.length} selected contacts?`,
      actionBtn: "Delete",
      actionBtnVariant: "danger",
      confirmAction: async () => {
        try {
          const results = await Promise.all(
            selectedContacts.map((id) => deleteContact(id))
          );

          const deleted = results.filter((r) => r?.success).length;

          resetSelection();
          refetch();

          if (deleted === selectedContacts.length) {
            showAlert("Selected contacts deleted successfully!", "success");
          } else {
            showAlert(
              `${deleted} contacts deleted. Some contacts could not be deleted.`,
              "danger"
            );
          }
        } catch (error) {
          console.error(error);
          showAlert("Internal Server Error!", "danger");
        }
      },
    });
  };

  return { handleDelete, handleBulkDelete };
}