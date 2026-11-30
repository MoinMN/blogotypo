"use client";

import { useEffect, useState } from "react";

const BanReasonModal = ({ count, busy, onConfirm, onCancel }) => {
  const [reason, setReason] = useState("");

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !busy && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onCancel]);

  return (
    <div
      className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/50 p-4"
      onClick={() => !busy && onCancel()}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0f172a] p-5 space-y-3 border border-gray-200 dark:border-gray-100/[0.08]"
        onClick={(e) => e.stopPropagation()}
      >
        <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
          Ban {count} blog{count === 1 ? "" : "s"}?
        </h4>

        <textarea
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={500}
          rows={4}
          placeholder="Reason for ban (optional, max 500 characters)"
          className="w-full rounded-xl border border-gray-200 dark:border-gray-100/[0.08] bg-gray-100 dark:bg-[#1e293b] p-3 text-sm outline-none text-gray-800 dark:text-gray-100"
        />

        <div className="flex justify-end gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="px-3 py-2 rounded-2xl text-sm font-medium bg-gray-200 dark:bg-gray-100/[0.06] text-gray-700 dark:text-gray-200"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onConfirm(reason)}
            className="px-3 py-2 rounded-2xl text-sm font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-60"
          >
            {busy ? "Banning..." : "Ban"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BanReasonModal;