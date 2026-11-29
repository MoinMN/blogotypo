"use client";

import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import { formatShortDateForAdmin } from "@components/FormatDate";

const base = "inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium";

const CreatorBanBadge = ({ blog }) => {
  if (!blog?.creatorBanned) {
    return (
      <span
        className={`${base} bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400`}
      >
        Active
      </span>
    );
  }

  const creator = blog?.creator;

  return (
    <OverlayTrigger
      placement="top"
      trigger={["hover", "focus"]}
      container={typeof document !== "undefined" ? document.body : undefined}
      overlay={
        <Tooltip>
          <div className="text-start">
            <div>
              <strong>Reason:</strong> {creator?.banReason || "N/A"}
            </div>
            <div>
              <strong>Banned By:</strong> {creator?.bannedBy?.email || "N/A"}
            </div>
            <div>
              <strong>Banned At:</strong>{" "}
              {creator?.bannedAt
                ? formatShortDateForAdmin(creator.bannedAt)
                : "N/A"}
            </div>
          </div>
        </Tooltip>
      }
    >
      <span
        className={`${base} bg-rose-100 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 cursor-pointer`}
        tabIndex={0}
      >
        Banned
        <i className="bi bi-info-circle text-[13px]" />
      </span>
    </OverlayTrigger>
  );
};

export default CreatorBanBadge;