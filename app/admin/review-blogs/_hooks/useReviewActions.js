
"use client";

import { useState } from "react";
import { useUI } from "@context/UIContext";
import { moderateBlogs } from "@actions/admin/blog/moderateBlogs";

export default function useReviewActions({ refetch, clearSelection }) {
  const { showAlert } = useUI();
  const [busy, setBusy] = useState(false);

  const run = async (ids, action, reason = "") => {
    if (!ids?.length) return false;

    setBusy(true);

    try {
      const res = await moderateBlogs({ ids, action, reason });

      if (!res.success) {
        showAlert(res.msg || "Something went wrong!", "danger");
        return false;
      }

      showAlert(res.msg, res.modified ? "success" : "warning");

      clearSelection();
      await refetch();

      return true;
    } catch (error) {
      console.error(error);
      showAlert("Internal Server Error!", "danger");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const publish = (ids) => run(ids, "publish");

  const ban = (ids, reason) => run(ids, "ban", reason);

  return { busy, publish, ban };
}
