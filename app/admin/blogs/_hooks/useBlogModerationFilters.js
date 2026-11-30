"use client";

import { useMemo } from "react";

// UI value -> real isBanned value sent to the server
const IS_BANNED = { banned: true, active: false };
const MODERATION_STATUSES = ["published", "reviewing", "banned"];

// Takes the filters from useListFilters and returns the filters to send to the
// server:
//   blogBanned "banned" | "active"            -> isBanned: true | false
//   moderation "published|reviewing|banned"   -> moderationStatus: "..."
// "all" sends nothing, so the server doesn't filter on it.
export default function useBlogModerationFilters(filters) {
  const key = JSON.stringify(filters);

  return useMemo(() => {
    const { blogBanned, moderation, ...rest } = filters;
    const query = { ...rest };

    if (blogBanned in IS_BANNED) query.isBanned = IS_BANNED[blogBanned];
    if (MODERATION_STATUSES.includes(moderation)) query.moderationStatus = moderation;

    return query;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}