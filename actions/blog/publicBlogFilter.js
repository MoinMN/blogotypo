const PUBLIC_FILTER = {
  moderationStatus: "published",
  isBanned: { $ne: true },
  creatorBanned: { $ne: true },
};

export default PUBLIC_FILTER