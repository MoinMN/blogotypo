"use client";

import Image from "next/image";
import Link from "next/link";
import Form from "react-bootstrap/Form";
import { formatDateForAdmin } from "@components/FormatDate";
import CreatorBanBadge from "./CreatorBanBadge";

const BlogRow = ({
  blog,
  serial,
  isSelectionMode,
  isSelected,
  onSelect,
  onDelete,
}) => (
  <tr
    className="
      !bg-gray-100 dark:!bg-[#0f172a]
      border-b border-gray-200 dark:border-gray-100/[0.05]
      hover:!bg-gray-200 dark:hover:!bg-gray-100/[0.04] transition-all
    "
  >
    <td className="px-3 py-2 text-center !bg-transparent !text-gray-700 dark:!text-gray-300">
      {isSelectionMode ? (
        <Form.Check
          type="checkbox"
          checked={isSelected}
          onChange={() => onSelect(blog._id)}
        />
      ) : (
        serial
      )}
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <Image
        src={blog?.thumbnail_image}
        width={56}
        height={56}
        alt="Thumbnail"
        className="rounded-xl object-cover border border-gray-200 dark:border-gray-100/[0.08]"
      />
    </td>

    <td className="px-3 py-2 min-w-[220px] !bg-transparent">
      <Link
        href={`/admin/blog/${blog?.slug}`}
        className="no-underline text-gray-800 dark:text-gray-100 hover:text-indigo-600 dark:hover:text-indigo-300 transition-all font-medium"
      >
        {blog?.title}
      </Link>
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <div className="space-y-1">
        <div className="font-medium !text-gray-800 dark:!text-gray-100">
          {blog?.creator?.name}
        </div>
        <Link
          href={`mailto:${blog?.creator?.email}`}
          className="no-underline text-xs text-indigo-600 dark:text-indigo-300"
        >
          {blog?.creator?.email}
        </Link>
      </div>
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <div className="flex flex-wrap gap-1">
        {blog?.categories?.map((cate, i) => (
          <span
            key={i}
            className="px-2 py-1 rounded-lg bg-gray-200 dark:bg-gray-100/[0.06] text-[11px] text-gray-700 dark:text-gray-200"
          >
            {cate}
          </span>
        ))}
      </div>
    </td>

    <td className="px-3 py-2 text-center !bg-transparent !text-gray-700 dark:!text-gray-300">
      {blog?.viewsCount ?? 0}
    </td>

    <td className="px-3 py-2 text-center !bg-transparent !text-gray-700 dark:!text-gray-300">
      {blog?.reviewsCount ?? 0}
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <CreatorBanBadge blog={blog} />
    </td>

    <td className="px-3 py-2 !bg-transparent">
      {blog?.isBanned ?
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium bg-rose-100 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 cursor-pointer`}
        >
          Banned
        </span>
        :
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400`}
        >
          Active
        </span>
      }
    </td>

    <td className="px-3 py-2 whitespace-nowrap !bg-transparent">
      <span
        title={`Moderation Status: ${blog?.moderationStatus}`}
        className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium cursor-help
      ${blog?.moderationStatus === "published"
            ? "bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            : blog?.moderationStatus === "reviewing"
              ? "bg-blue-100 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400"
              : blog?.moderationStatus === "banned"
                ? "bg-rose-100 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400"
                : "bg-gray-100 dark:bg-gray-500/10 text-gray-600 dark:text-gray-400"
          }`}
      >
        {blog?.moderationStatus
          ? blog.moderationStatus.charAt(0).toUpperCase() +
          blog.moderationStatus.slice(1)
          : "Unknown"}
      </span>
    </td>

    <td className="px-3 py-2 whitespace-nowrap !bg-transparent !text-gray-700 dark:!text-gray-300">
      {formatDateForAdmin(blog?.date)}
    </td>

    <td className="px-3 py-2 !bg-transparent">
      <div className="flex justify-center">
        <button
          onClick={() => onDelete(blog._id)}
          aria-label="Delete blog"
          className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-all"
        >
          <i className="fa-solid fa-trash-can text-sm" />
        </button>
      </div>
    </td>
  </tr>
);

export default BlogRow;