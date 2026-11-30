
"use client";

const STAT_ITEMS = [
  {
    label: "Spam detected",
    key: "totalSpamDetected",
    icon: "🚩",
  },
  {
    label: "Blogs banned",
    key: "totalBlogsBanned",
    icon: "🚫",
  },
  {
    label: "Blogs deleted",
    key: "totalBlogsDeleted",
    icon: "🗑️",
  },
  {
    label: "Users banned",
    key: "totalUsersBanned",
    icon: "👤",
  },
  {
    label: "Sent for review",
    key: "totalBlogsSentForReview",
    icon: "🔍",
  },
  {
    label: "Published after review",
    key: "totalBlogsPublishedAfterReview",
    icon: "✅",
  },
  {
    label: "Blogs cleared",
    key: "totalBlogsCleared",
    icon: "🛡️",
  },
];

const ModerationStatsCard = ({ stats = {} }) => {
  return (
    <div className="rounded-2xl border border-gray-200 dark:border-gray-100/[0.06] bg-white dark:bg-[#0f0f22] p-4 md:p-5">
      <div className="mb-5">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Moderation Overview
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Lifetime spam and moderation statistics
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {STAT_ITEMS.map((item) => (
          <div
            key={item.key}
            className="rounded-xl border border-gray-200 dark:border-gray-100/[0.06] bg-gray-50 dark:bg-gray-100/[0.03] p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-lg">{item.icon}</span>
              <span className="text-xl font-bold text-gray-900 dark:text-gray-100 tabular-nums">
                {(stats[item.key] || 0).toLocaleString()}
              </span>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
              {item.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ModerationStatsCard;
