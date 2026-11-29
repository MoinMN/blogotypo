"use client";

import { useEffect, useRef, useState } from "react";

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
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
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
    { label: "Verify", icon: "fa-solid fa-circle-check", color: "text-emerald-500", onClick: onVerify },
    { label: "Unverify", icon: "fa-solid fa-circle-xmark", color: "text-amber-500", onClick: onUnverify },
    { divider: true },
    { label: "Ban", icon: "fa-solid fa-ban", color: "text-orange-500", onClick: onBan },
    { label: "Unban", icon: "fa-solid fa-user-check", color: "text-sky-500", onClick: onUnban },
    { divider: true },
    { label: "Delete", icon: "fa-solid fa-trash-can", color: "text-rose-500", onClick: onDelete, danger: true },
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
          w-9 h-9 rounded-xl flex items-center justify-center
          bg-gray-200 dark:bg-gray-100/[0.06]
          text-gray-700 dark:text-gray-200
          hover:bg-gray-300 dark:hover:bg-gray-100/[0.1]
          disabled:opacity-40 disabled:cursor-not-allowed transition-all
        "
      >
        <i className="fa-solid fa-ellipsis-vertical" />
      </button>

      {open && (
        <div
          role="menu"
          className="
            absolute right-0 mt-2 w-48 z-50 p-1.5 rounded-xl
            border border-gray-200 dark:border-gray-100/[0.08]
            bg-white dark:bg-[#0f172a] shadow-xl shadow-black/20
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
                  w-full flex items-center gap-2.5 px-3 py-2 rounded-lg
                  text-sm text-left transition-colors
                  ${
                    item.danger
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

export default BulkActionsMenu;