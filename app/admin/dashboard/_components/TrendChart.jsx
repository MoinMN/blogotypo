"use client";

// Dependency-free grouped bar chart: users vs blogs
const TrendChart = ({ title, subtitle, data = [] }) => {
  const max = Math.max(1, ...data.flatMap((d) => [d.users, d.blogs]));
  const totalUsers = data.reduce((s, d) => s + d.users, 0);
  const totalBlogs = data.reduce((s, d) => s + d.blogs, 0);

  return (
    <div className="rounded-3xl border border-gray-200 dark:border-gray-100/[0.06] bg-gray-100 dark:bg-[#0f0f22] p-5 md:p-6 h-full">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base md:text-lg font-bold text-gray-900 dark:text-gray-100">
            {title}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-gray-600 dark:text-gray-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" />
            Users
            <b className="text-gray-900 dark:text-gray-100">{totalUsers}</b>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-violet-300 dark:bg-violet-400" />
            Blogs
            <b className="text-gray-900 dark:text-gray-100">{totalBlogs}</b>
          </span>
        </div>
      </div>

      <div className="mt-6 flex items-stretch gap-2 md:gap-4 h-48">
        {data.map((d) => (
          <div
            key={d.label}
            className="flex-1 flex flex-col items-center gap-2 min-w-0"
            title={`${d.full}: ${d.users} users, ${d.blogs} blogs`}
          >
            <div className="flex-1 w-full flex items-end justify-center gap-1 border-b border-gray-300 dark:border-gray-100/[0.08]">
              <div
                className="w-full max-w-[16px] rounded-t bg-indigo-500 min-h-[2px]"
                style={{ height: `${(d.users / max) * 100}%` }}
              />
              <div
                className="w-full max-w-[16px] rounded-t bg-violet-300 dark:bg-violet-400 min-h-[2px]"
                style={{ height: `${(d.blogs / max) * 100}%` }}
              />
            </div>
            <span className="text-[11px] text-gray-500 dark:text-gray-400">
              {d.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TrendChart;