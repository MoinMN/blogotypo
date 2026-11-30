"use client";

import Image from "next/image";
import Link from "next/link";
import Form from "react-bootstrap/Form";
import { formatDateForAdmin } from "@components/FormatDate";
import CreatorBanBadge from "@app/admin/blogs/_components/CreatorBanBadge";

const spamClass = (score = 0) =>
  score >= 70
    ? "bg-rose-100 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400"
    : score >= 40
      ? "bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400"
      : "bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";

const ReviewBlogRow = ({
  blog,
  serial,
  busy,
  isSelected,
  onToggle,
  onPublish,
  onBan,
}) => (
  <tr
    className={`
      border-b border-gray-200 dark:border-gray-100/[0.05]
      hover:!bg-gray-200 dark:hover:!bg-gray-100/[0.04] transition-all
      ${isSelected
        ? "!bg-indigo-50 dark:!bg-indigo-500/10"
        : "!bg-gray-100 dark:!bg-[#0f172a]"}
    `}
  >
    {/* Checkbox */}
    <td className="px-3 py-2 text-center min-w-[50px] whitespace-nowrap !bg-transparent">
      <Form.Check
        type="checkbox"
        checked={isSelected}
        onChange={() => onToggle(blog._id)}
        aria-label={`Select ${blog?.title}`}
      />
    </td>

    {/* Serial */}
    <td className="px-3 py-2 text-center min-w-[60px] whitespace-nowrap !bg-transparent !text-gray-700 dark:!text-gray-300">
      {serial}
    </td>

    {/* Thumbnail */}
    <td className="px-3 py-2 min-w-[100px] whitespace-nowrap !bg-transparent">
      {blog?.thumbnail_image ? (
        <Image
          src={blog.thumbnail_image}
          width={56}
          height={56}
          alt="Thumbnail"
          className="w-14 h-14 min-w-14 min-h-14 shrink-0 rounded-xl object-cover border border-gray-200 dark:border-gray-100/[0.08]"
        />
      ) : (
        <div className="w-14 h-14 rounded-xl bg-gray-200 dark:bg-gray-100/[0.06]" />
      )}
    </td>

    {/* Title */}
    <td className="px-3 py-2 min-w-[200px] max-w-[300px] whitespace-normal !bg-transparent">
      <Link
        href={`/admin/blog/${blog?.slug}`}
        className="break-words no-underline text-gray-800 dark:text-gray-100 hover:text-indigo-600 dark:hover:text-indigo-300 transition-all font-medium"
      >
        {blog?.title}
      </Link>
    </td>

    {/* Creator */}
    <td className="px-3 py-2 min-w-[140px] max-w-[220px] whitespace-normal !bg-transparent">
      <div className="space-y-1">
        <div className="font-medium break-words !text-gray-800 dark:!text-gray-100">
          {blog?.creator?.name}
        </div>
        <Link
          href={`mailto:${blog?.creator?.email}`}
          className="break-all no-underline text-xs text-indigo-600 dark:text-indigo-300"
        >
          {blog?.creator?.email}
        </Link>
      </div>
    </td>

    {/* Categories */}
    <td className="px-3 py-2 min-w-[150px] max-w-[250px] whitespace-normal !bg-transparent">
      <div className="flex flex-wrap gap-1">
        {blog?.categories?.map((cate, i) => (
          <span
            key={i}
            className="max-w-full break-words whitespace-normal px-2 py-1 rounded-lg bg-gray-200 dark:bg-gray-100/[0.06] text-[11px] text-gray-700 dark:text-gray-200"
          >
            {cate}
          </span>
        ))}
      </div>
    </td>

    {/* Spam score (hover to see reasons) */}
    <td className="px-3 py-2 text-center min-w-[80px] whitespace-nowrap !bg-transparent">
      <span
        title={(blog?.spamReasons || []).join("\n") || "No spam reasons"}
        className={`inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-medium cursor-help ${spamClass(
          blog?.spamScore
        )}`}
      >
        {blog?.spamScore ?? 0}
      </span>
    </td>

    {/* Creator Ban Status */}
    <td className="px-3 py-2 min-w-[110px] whitespace-nowrap !bg-transparent">
      <CreatorBanBadge blog={blog} />
    </td>

    {/* Blog Ban Status */}
    <td className="px-3 py-2 min-w-[90px] whitespace-nowrap !bg-transparent">
      {blog?.isBanned ? (
        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium bg-rose-100 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400">
          Banned
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[11px] font-medium bg-emerald-100 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          Active
        </span>
      )}
    </td>

    {/* Moderation */}
    <td className="px-3 py-2 min-w-[120px] whitespace-nowrap !bg-transparent">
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

    {/* Published Date */}
    <td className="px-3 py-2 min-w-[120px] whitespace-nowrap !bg-transparent !text-gray-700 dark:!text-gray-300">
      {formatDateForAdmin(blog?.date)}
    </td>

    {/* Actions */}
    <td className="px-3 py-2 min-w-[120px] whitespace-nowrap !bg-transparent">
      <div className="flex justify-center gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => onPublish([blog._id])}
          aria-label="Publish blog"
          title="Publish"
          className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 transition-all disabled:opacity-50"
        >
          <i className="fa-solid fa-check text-sm" />
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onBan([blog._id])}
          aria-label="Ban blog"
          title="Ban"
          className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 transition-all disabled:opacity-50"
        >
          <i className="fa-solid fa-ban text-sm" />
        </button>
      </div>
    </td>
  </tr>
);

export default ReviewBlogRow;