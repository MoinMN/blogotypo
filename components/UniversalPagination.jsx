"use client";

const UniversalPagination = ({
  currentPage = 1,
  totalSize = 0,
  itemsPerPage = 10,
  onPageChange,
  className = "",
}) => {
  const totalPages = Math.ceil(totalSize / itemsPerPage);

  if (totalPages <= 1) return null;

  const handleChange = (page) => {
    if (page < 1 || page > totalPages) return;
    onPageChange?.(page);
  };

  // Returns e.g. [1, "...", 4, 5, 6, "...", 400]
  const getPageNumbers = () => {
    const siblings = 1; // pages shown on each side of the current page
    const totalSlots = siblings * 2 + 5; // first + last + current + 2 ellipsis + siblings

    // Few pages: show them all
    if (totalPages <= totalSlots) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const leftSibling = Math.max(currentPage - siblings, 1);
    const rightSibling = Math.min(currentPage + siblings, totalPages);

    const showLeftDots = leftSibling > 2;
    const showRightDots = rightSibling < totalPages - 1;

    const range = (start, end) =>
      Array.from({ length: end - start + 1 }, (_, i) => start + i);

    // Near the start: 1 2 3 4 5 ... last
    if (!showLeftDots && showRightDots) {
      const leftCount = 3 + siblings * 2;
      return [...range(1, leftCount), "right-dots", totalPages];
    }

    // Near the end: 1 ... n-4 n-3 n-2 n-1 n
    if (showLeftDots && !showRightDots) {
      const rightCount = 3 + siblings * 2;
      return [1, "left-dots", ...range(totalPages - rightCount + 1, totalPages)];
    }

    // In the middle: 1 ... 4 5 6 ... last
    return [
      1,
      "left-dots",
      ...range(leftSibling, rightSibling),
      "right-dots",
      totalPages,
    ];
  };

  const generatePages = () =>
    getPageNumbers().map((item) => {
      if (typeof item === "string") {
        return (
          <span
            key={item}
            className="px-2 py-1.5 text-sm text-gray-500 dark:text-gray-400 select-none"
          >
            …
          </span>
        );
      }

      return (
        <button
          key={item}
          onClick={() => handleChange(item)}
          className={`
            px-3 py-1.5 rounded-lg text-sm font-medium transition
            ${currentPage === item
              ? "bg-indigo-600 text-gray-50"
              : "bg-gray-100 dark:bg-[#0f0f22] text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-50/10"
            }
          `}
        >
          {item}
        </button>
      );
    });

  return (
    <div className={`flex flex-wrap justify-center items-center gap-2 mt-6 ${className}`}>

      <button
        onClick={() => handleChange(1)}
        disabled={currentPage === 1}
        className="px-3 py-1.5 rounded-lg text-gray-900 dark:text-gray-50 bg-gray-100 dark:bg-gray-800 disabled:opacity-40"
      >
        «
      </button>

      <button
        onClick={() => handleChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1.5 rounded-lg text-gray-900 dark:text-gray-50 bg-gray-100 dark:bg-gray-800 disabled:opacity-40"
      >
        ‹
      </button>

      {generatePages()}

      <button
        onClick={() => handleChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1.5 rounded-lg text-gray-900 dark:text-gray-50 bg-gray-100 dark:bg-gray-800 disabled:opacity-40"
      >
        ›
      </button>

      <button
        onClick={() => handleChange(totalPages)}
        disabled={currentPage === totalPages}
        className="px-3 py-1.5 rounded-lg text-gray-900 dark:text-gray-50 bg-gray-100 dark:bg-gray-800 disabled:opacity-40"
      >
        »
      </button>
    </div>
  );
};

export default UniversalPagination;