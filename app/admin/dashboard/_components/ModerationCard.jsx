"use client";

const Row = ({ label, banned = 0, total = 0, bar }) => {
  const pct = total > 0 ? (banned / total) * 100 : 0;

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {label}
        </span>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          <b className="text-gray-900 dark:text-gray-100">{banned}</b> of{" "}
          {total} · {pct.toFixed(1)}%
        </span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-gray-300/70 dark:bg-gray-100/[0.06] overflow-hidden">
        <div
          className={`h-full rounded-full ${bar}`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
    </div>
  );
};

const ModerationCard = ({ userStats = {}, blogStats = {} }) => (
  <div className="rounded-3xl border border-gray-200 dark:border-gray-100/[0.06] bg-gray-100 dark:bg-[#0f0f22] p-5 md:p-6 h-full">
    <h3 className="text-base md:text-lg font-bold text-gray-900 dark:text-gray-100">
      Moderation
    </h3>
    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
      Banned share of all accounts and blogs
    </p>

    <div className="mt-6 flex flex-col gap-6">
      <Row
        label="Banned users"
        banned={userStats.banned}
        total={userStats.total}
        bar="bg-red-500"
      />
      <Row
        label="Banned blogs"
        banned={blogStats.banned}
        total={blogStats.total}
        bar="bg-amber-500"
      />
    </div>
  </div>
);

export default ModerationCard;