
"use client";

import Modal from "react-bootstrap/Modal";

const ConfirmReasonModal = ({
  show,
  title = "Confirm Action",
  label = "Reason",
  count,
  placeholder = "Enter reason...",
  reason,
  loading = false,
  confirmText = "Confirm",
  loadingText = "Processing...",
  confirmVariant = "rose",
  maxLength = 300,
  onChange,
  onClose,
  onConfirm,
}) => {
  const confirmColors = {
    rose: "bg-rose-500 hover:bg-rose-400",
    indigo: "bg-indigo-600 hover:bg-indigo-500",
    emerald: "bg-emerald-600 hover:bg-emerald-500",
    red: "bg-red-600 hover:bg-red-500",
  };

  return (
    <Modal
      show={show}
      onHide={() => !loading && onClose()}
      centered
      contentClassName="!rounded-2xl !border !border-gray-200 dark:!border-gray-100/[0.08] !bg-white dark:!bg-[#0f172a]"
    >
      <Modal.Header
        closeButton
        closeVariant="white"
        className="!border-b !border-gray-200 dark:!border-gray-100/[0.08]"
      >
        <Modal.Title className="!text-lg !font-semibold text-gray-900 dark:text-gray-100">
          {title}
          {count !== undefined && (
            <span> ({count})</span>
          )}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label} <span className="text-rose-500">*</span>
        </label>

        <textarea
          rows={4}
          autoFocus
          value={reason}
          onChange={(e) => onChange(e.target.value)}
          maxLength={maxLength}
          placeholder={placeholder}
          disabled={loading}
          className="
            w-full px-3 py-2 rounded-xl resize-none outline-none
            border border-gray-200 dark:border-gray-100/[0.08]
            bg-gray-100 dark:bg-[#0b1220]
            text-sm text-gray-800 dark:text-gray-100
            placeholder:text-gray-400 dark:placeholder:text-gray-500
            focus:border-indigo-500 disabled:opacity-60
          "
        />

        <div className="text-right text-xs text-gray-400 mt-1">
          {reason.length}/{maxLength}
        </div>
      </Modal.Body>

      <Modal.Footer className="!border-t !border-gray-200 dark:!border-gray-100/[0.08] gap-2">
        <button
          type="button"
          disabled={loading}
          onClick={onClose}
          className="px-3 py-2 rounded-xl bg-gray-200 dark:bg-gray-100/[0.06] text-gray-700 dark:text-gray-200 text-sm font-medium disabled:opacity-40"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={onConfirm}
          disabled={loading || !reason.trim()}
          className={`px-3 py-2 rounded-xl ${confirmColors[confirmVariant] || confirmColors.rose} disabled:opacity-40 text-white text-sm font-medium transition-all`}
        >
          {loading ? loadingText : confirmText}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default ConfirmReasonModal;
