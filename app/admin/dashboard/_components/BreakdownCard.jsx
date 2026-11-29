"use client";

// Horizontal bar list, used for categories and user roles
const BreakdownCard = ({ title, subtitle, items = [], bar = "bg-indigo-500" }) => {
  const total = items.reduce((s, i) => s + i.value, 0);

  return (
    <div className="rounded-3xl border border-gray-200 dark:border-gray-100/[0.06] bg-gray-100 dark:bg-[#0f0f22] p-5 md:p-6 h-full">
      <h3 className="text-base md:text-lg font-bold text-gray-900 dark:text-gray-100">
        {title}
      </h3>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
        {subtitle}
      </p>

      {items.length === 0 ? (
        <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
          Nothing to show yet.
        </p>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {items.map((item) => {
            const pct = total > 0 ? (item.value / total) * 100 : 0;
            return (
              <li key={item.label}>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm capitalize text-gray-700 dark:text-gray-300">
                    {item.label}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    <b className="text-gray-900 dark:text-gray-100">
                      {item.value}
                    </b>{" "}
                    · {pct.toFixed(0)}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-gray-300/70 dark:bg-gray-100/[0.06] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default BreakdownCard;