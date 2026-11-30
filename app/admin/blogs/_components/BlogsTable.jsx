"use client";

import Table from "react-bootstrap/Table";
import Form from "react-bootstrap/Form";
import BlogRow from "./BlogRow";

const TH =
  "px-3 py-2 !bg-gray-100 dark:!bg-[#0f172a] !text-gray-700 dark:!text-gray-300 font-semibold";

const COLUMNS = [
  { label: "Thumbnail" },
  { label: "Title" },
  { label: "Creator" },
  { label: "Categories" },
  { label: "Views", center: true },
  { label: "Reviews", center: true },
  { label: "Creator" },
  { label: "Banned" },
  { label: "Moderation" },
  { label: "Published" },
  { label: "Action", center: true },
];

const BlogsTable = ({
  blogs,
  page,
  limit,
  loading,
  isSelectionMode,
  selectedBlogs,
  allSelected,
  onSelect,
  onSelectAll,
  onDelete,
}) => (
  <div
    className={`
      rounded-3xl transition-opacity
      border border-gray-200 dark:border-gray-100/[0.08]
      bg-gray-100 dark:!bg-[#0f172a]
      ${loading ? "opacity-60 pointer-events-none" : ""}
    `}
  >
    <div className="w-full overflow-x-auto">
      <Table
        hover
        className="mb-0 align-middle text-sm !bg-transparent text-gray-700 dark:text-gray-200 min-w-max"
      >
        <thead className="!bg-gray-100 dark:!bg-[#0f172a] border-b border-gray-200 dark:border-gray-100/[0.06]">
          <tr className="!bg-gray-100 dark:!bg-[#0f172a]">
            <th className={`${TH} text-center`}>
              {isSelectionMode ? (
                <Form.Check
                  type="checkbox"
                  onChange={onSelectAll}
                  checked={allSelected}
                />
              ) : (
                "Sr"
              )}
            </th>

            {COLUMNS.map((col, index) => (
              <th
                key={`${col.label}-${index}`}
                className={`${TH} ${col.center ? "text-center" : ""}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="!bg-gray-100 dark:!bg-[#0f172a]">
          {blogs.map((blog, index) => (
            <BlogRow
              key={blog._id}
              blog={blog}
              serial={index + 1 + (page - 1) * limit}
              isSelectionMode={isSelectionMode}
              isSelected={selectedBlogs.includes(blog._id)}
              onSelect={onSelect}
              onDelete={onDelete}
            />
          ))}
        </tbody>
      </Table>
    </div>
  </div>
);

export default BlogsTable;