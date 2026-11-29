"use client";

import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import { formatShortDateForAdmin } from "@components/FormatDate";

const base =
  "inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium";
const green = "bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
const red = "bg-rose-100 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400";

export const VerifiedBadge = ({ verified }) => (
  <span className={`${base} ${verified ? green : red}`}>
    {verified ? "Verified" : "Unverified"}
  </span>
);

export const BanBadge = ({ user }) => {
  if (!user?.isBanned) {
    return <span className={`${base} ${green}`}>Active</span>;
  }

  return (
    <OverlayTrigger
      placement="top"
      trigger={["hover", "focus"]}
      container={typeof document !== "undefined" ? document.body : undefined}
      overlay={
        <Tooltip>
          <div className="text-start">
            <div>
              <strong>Reason:</strong> {user?.banReason || "N/A"}
            </div>
            <div>
              <strong>Banned By:</strong> {user?.bannedBy?.email || "N/A"}
            </div>
            <div>
              <strong>Banned At:</strong>{" "}
              {user?.bannedAt ? formatShortDateForAdmin(user.bannedAt) : "N/A"}
            </div>
          </div>
        </Tooltip>
      }
    >
      <span className={`${base} ${red} cursor-pointer`} tabIndex={0}>
        Banned
        <i className="bi bi-info-circle text-[13px]" />
      </span>
    </OverlayTrigger>
  );
};