"use client";

const TopAuthors = ({ authors = [] }) => {
  const max = Math.max(1, ...authors.map((a) => a.blogs));

  return (
    <div className="rounded-3xl border border-gray-200 dark:border-gray-100/[0.06] bg-gray-100 dark:bg-[#0f0f22] p-5 md:p-6 h-full">
      <h3 className="text-base md:text-lg font-bold text-gray-900 dark:text-gray-100">
        Top authors
      </h3>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
        Most published blogs of all time
      </p>

      {authors.length === 0 ? (
        <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
          No blogs have been published yet.
        </p>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {authors.map((a) => (
            <li key={a.id} className="flex items-center gap-3">
              {a.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={a.image}
                  alt={a.name}
                  className="w-9 h-9 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center bg-indigo-200 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 text-sm font-bold">
                  {a.name.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {a.name}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400 shrink-0">
                    {a.blogs} {a.blogs === 1 ? "blog" : "blogs"}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 rounded-full bg-gray-300/70 dark:bg-gray-100/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-indigo-500"
                    style={{ width: `${(a.blogs / max) * 100}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default TopAuthors;