"use client";

import Modal from "react-bootstrap/Modal";

const ConfirmModal = ({
  show,
  title = "Confirm Action",
  message = "Are you sure you want to continue?",
  loading = false,
  confirmText = "Confirm",
  loadingText = "Processing...",
  confirmVariant = "indigo",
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
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <p className="text-sm text-gray-700 dark:text-gray-300 mb-0">
          {message}
        </p>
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
          disabled={loading}
          onClick={onConfirm}
          className={`px-3 py-2 rounded-xl ${confirmColors[confirmVariant] || confirmColors.indigo
            } disabled:opacity-40 text-white text-sm font-medium transition-all`}
        >
          {loading ? loadingText : confirmText}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default ConfirmModal;
