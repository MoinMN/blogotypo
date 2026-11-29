"use client";

import { useUI } from "@context/UIContext";
import { deleteBlog } from "@actions/admin/blog/deleteBlog";

export default function useBlogActions({ selectedBlogs, resetSelection, refetch }) {
  const { showAlert, showModal } = useUI();

  const handleDelete = (blogId) => {
    if (!blogId) return;

    showModal({
      title: "Confirmation",
      body: "Do you really want to delete this blog?",
      actionBtn: "Delete",
      actionBtnVariant: "danger",
      confirmAction: async () => {
        try {
          const result = await deleteBlog(blogId);

          if (result.success) {
            showAlert(result.msg || "Blog deleted successfully!", "success");
            refetch();
            return;
          }

          showAlert(result.msg || "Failed to delete blog!", "danger");
        } catch (error) {
          console.error("Error while deleting blog:", error);
          showAlert("Internal Server Error!", "danger");
        }
      },
    });
  };

  const handleBulkDelete = () => {
    if (selectedBlogs.length === 0) return;

    showModal({
      title: "Confirmation",
      body: `Delete ${selectedBlogs.length} selected blogs?`,
      actionBtn: "Delete",
      actionBtnVariant: "danger",
      confirmAction: async () => {
        try {
          const results = await Promise.all(
            selectedBlogs.map((id) => deleteBlog(id))
          );

          const deleted = results.filter((r) => r?.success).length;

          resetSelection();
          refetch();

          if (deleted === selectedBlogs.length) {
            showAlert("Selected blogs deleted successfully!", "success");
          } else {
            showAlert(
              `${deleted} blogs deleted. Some blogs could not be deleted.`,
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