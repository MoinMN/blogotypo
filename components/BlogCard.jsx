"use client";

import OverlayTrigger from 'react-bootstrap/OverlayTrigger';
import Tooltip from 'react-bootstrap/Tooltip';
import 'bootstrap/dist/css/bootstrap.min.css';

import LimitedBlogContent from "./LimitedBlogContent";
import { formatDateForBlog } from "./FormatDate";

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useUI } from '@context/UIContext';
import { useDeleteMyBlogMutation } from '@redux/services/myBlogsApi';
import { useState } from 'react';
import { deleteBlog } from '@actions/blog/manageBlog';

const MAX_VISIBLE_CATEGORIES = 3;

/* Average rating out of 5, with partial stars (e.g. 4.3 fills 86%) */
const StarRating = ({ value = 0 }) => {
  const pct = (Math.max(0, Math.min(5, value)) / 5) * 100;
  const stars = [...Array(5)].map((_, i) => (
    <i key={i} className="fa-solid fa-star px-[1px] flex-shrink-0" />
  ));

  return (
    <span className="relative inline-flex text-[11px] sm:text-xs leading-none" aria-hidden="true">
      <span className="flex whitespace-nowrap text-gray-300 dark:text-gray-700">{stars}</span>
      <span
        className="absolute inset-y-0 left-0 flex overflow-hidden whitespace-nowrap text-amber-400"
        style={{ width: `${pct}%` }}
      >
        {stars}
      </span>
    </span>
  );
};

const BlogCard = ({ blog, copiedLinkTitle, setCopiedLinkTitle }) => {
  const { data: session } = useSession();
  const router = useRouter();
  const [imgErr, setImgErr] = useState(false);
  const [avatarErr, setAvatarErr] = useState(false);

  const [deleteMyBlog] = useDeleteMyBlogMutation();
  const { showAlert, showModal } = useUI();

  const handleCopyLink = (slug) => {
    const shareUrl = `${process.env.NEXT_PUBLIC_NEXTAUTH_URL}/blog/` + slug;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl)
        .then(() => setCopiedLinkTitle(slug))
        .catch((err) => console.error("Failed to copy: ", err));
    } else {
      const textArea = document.createElement("textarea");
      textArea.value = shareUrl;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        setCopiedLinkTitle(slug);
      } catch (err) {
        console.error("Fallback: Unable to copy", err);
      }
      document.body.removeChild(textArea);
    }
  };

  const handleConfirmationDeleteBlog = (blogId, blogTitle) => {
    const title = blogTitle?.length > 80 ? `${blogTitle?.substring(0, 80)}...` : blogTitle;
    showModal({
      title: "Confirmation",
      body: `Do you really want to delete blog with title "${title}" ?`,
      actionBtn: "Delete",
      actionBtnVariant: "danger",
      confirmAction: async () => await handleDeleteBlog(blogId)
    });
  };

  const handleDeleteBlog = async (blogId) => {
    if (!blogId) {
      showAlert("Blog not found!", "danger");
      return;
    }

    try {
      const result = await deleteBlog(blogId);

      if (result.success) {
        await deleteMyBlog(blogId);
        showAlert(result.msg, "success");
      } else {
        showAlert(result.msg || "Failed to delete blog!", "danger");
      }
    } catch (error) {
      console.error("Error while deleting blog:", error);
      showAlert("Internal Server Error!", "danger");
    }
  };

  const handleEditBlog = (blogId) => router.push('/publish-blog?blogId=' + blogId);

  const isOwner = session?.user?.id === blog?.creator || session?.user?.id === blog?.creator?._id;
  const isCopied = copiedLinkTitle === blog?.slug;

  /* Works with both full blogs (reviews / viewedBy arrays) and the lighter
     list payload (reviewsCount / viewsCount / avgRating) */
  const reviewsCount = blog?.reviewsCount ?? blog?.reviews?.length ?? 0;
  const viewsCount = blog?.viewsCount ?? blog?.viewedBy?.length ?? 0;
  const avgRating =
    typeof blog?.avgRating === "number"
      ? blog.avgRating
      : Array.isArray(blog?.reviews) && blog.reviews.length > 0
        ? blog.reviews.reduce((sum, r) => sum + (Number(r?.rating) || 0), 0) / blog.reviews.length
        : 0;
  const hasRating = reviewsCount > 0;
  const ratingText = avgRating.toFixed(1);

  const categories = blog?.categories || [];
  const visibleCategories = categories.slice(0, MAX_VISIBLE_CATEGORIES);
  const hiddenCategories = categories.length - visibleCategories.length;

  // creator is populated (object) on list pages, or just an id on some pages
  const author = blog?.creator && typeof blog.creator === "object" ? blog.creator : null;

  // ~200 words per minute, tags stripped
  const readingTime = (() => {
    if (typeof blog?.content !== "string" || !blog.content) return 0;
    const words = blog.content.replace(/<[^>]*>/g, " ").split(/\s+/).filter(Boolean).length;
    return words ? Math.max(1, Math.round(words / 200)) : 0;
  })();

  return (
    <article
      className="
        group
        bg-white dark:bg-[#0f0f22]
        border border-gray-200 dark:border-gray-100/[0.07]
        hover:border-indigo-300 dark:hover:border-indigo-500/30
        rounded-2xl
        p-3 sm:p-4
        shadow-sm hover:shadow-md dark:shadow-none
        transition-all duration-300
      "
    >
      {/* ── Author · date · reading time ── */}
      <div className="flex items-center gap-2 mb-2.5 sm:mb-3 text-[11px] sm:text-xs text-gray-400 dark:text-gray-500 min-w-0">
        {author?.name && (
          <>
            {!avatarErr && author?.image ? (
              <img
                src={author.image}
                alt=""
                loading="lazy"
                onError={() => setAvatarErr(true)}
                className="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex-shrink-0 flex items-center justify-center bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-[10px] font-bold uppercase">
                {author.name.charAt(0)}
              </span>
            )}
            <span className="font-medium text-gray-700 dark:text-gray-300 truncate max-w-[140px] sm:max-w-[200px]">
              {author.name}
            </span>
            <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700 flex-shrink-0" />
          </>
        )}

        <span className="flex-shrink-0">{formatDateForBlog(blog?.date)}</span>

        {readingTime > 0 && (
          <span className="hidden sm:flex items-center gap-2 flex-shrink-0">
            <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700" />
            <span className="flex items-center gap-1">
              <i className="fa-regular fa-clock text-[10px]" />
              {readingTime} min read
            </span>
          </span>
        )}
      </div>

      {/* ── Thumbnail + main content ── */}
      <div className="flex gap-3 sm:gap-4">

        {/* Thumbnail */}
        <div
          className="
            flex-shrink-0 self-start
            w-24 h-24
            sm:w-36 sm:h-28
            md:w-48 md:h-32
            overflow-hidden rounded-xl
            bg-gray-100 dark:bg-gray-100/[0.04]
          "
        >
          {!imgErr && blog?.thumbnail_image ? (
            <img
              src={blog.thumbnail_image}
              alt="Thumbnail"
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={() => setImgErr(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <i className="fa-regular fa-image text-gray-300 dark:text-gray-600 text-2xl" />
            </div>
          )}
        </div>

        {/* Right content */}
        <div className="flex flex-col flex-1 min-w-0">

          {/* Categories (max 2 on mobile, 3 on larger screens) */}
          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1 mb-1.5">
              {visibleCategories.map((category, inx) => (
                <span
                  key={inx}
                  className={`
                    ${inx >= 2 ? "hidden sm:inline-block" : ""}
                    max-w-[110px] sm:max-w-[140px] truncate
                    px-2 py-0.5 rounded-full
                    bg-indigo-50 dark:bg-indigo-500/10
                    text-indigo-600 dark:text-indigo-300
                    text-[10px] sm:text-[11px] font-medium capitalize
                  `}
                >
                  {category.split("-").join(" ")}
                </span>
              ))}
              {categories.length > 2 && (
                <span className="sm:hidden text-[10px] font-medium text-gray-400 dark:text-gray-500">
                  +{categories.length - 2}
                </span>
              )}
              {hiddenCategories > 0 && (
                <span className="hidden sm:inline text-[11px] font-medium text-gray-400 dark:text-gray-500">
                  +{hiddenCategories}
                </span>
              )}
            </div>
          )}

          {/* Title */}
          <h3
            onClick={() => router.push(`/blog/${blog?.slug}`)}
            className="
              text-gray-900 dark:text-gray-100
              text-[15px] sm:text-base md:text-lg
              font-semibold leading-snug
              cursor-pointer
              hover:text-indigo-600 dark:hover:text-indigo-400
              transition-colors duration-200
              line-clamp-2
            "
          >
            {blog?.title}
          </h3>

          {/* Starting content — tablet / desktop */}
          <div
            className="
              hidden sm:block
              text-gray-500 dark:text-gray-400
              text-xs md:text-sm
              leading-relaxed line-clamp-2
              mt-1.5
            "
          >
            <LimitedBlogContent
              content={blog?.content}
              maxLengthSM={120}
              maxLengthMD={220}
            />
          </div>
        </div>
      </div>

      {/* Starting content — mobile: short, full width under the image */}
      <div className="sm:hidden mt-2.5 text-xs leading-relaxed text-gray-500 dark:text-gray-400 line-clamp-2">
        <LimitedBlogContent
          content={blog?.content}
          maxLengthSM={90}
          maxLengthMD={90}
        />
      </div>

      {/* ── Footer: rating · stats · owner actions ── */}
      <div
        className="
          flex items-center justify-between flex-wrap gap-x-3 gap-y-2.5
          mt-3 pt-3
          border-t border-gray-100 dark:border-gray-100/[0.06]
          text-[11px] sm:text-xs
          text-gray-400 dark:text-gray-500
        "
      >
        {/* Rating */}
        <OverlayTrigger
          placement="top"
          trigger={["hover", "focus"]}
          overlay={
            <Tooltip id={`rating-${blog?._id}`}>
              {hasRating
                ? `${ratingText} out of 5 · ${reviewsCount} review${reviewsCount !== 1 ? "s" : ""}`
                : "No ratings yet"}
            </Tooltip>
          }
        >
          <span
            className="inline-flex items-center gap-1.5 cursor-default"
            aria-label={hasRating ? `Rated ${ratingText} out of 5 from ${reviewsCount} reviews` : "No ratings yet"}
          >
            <StarRating value={hasRating ? avgRating : 0} />
            {hasRating ? (
              <>
                <span className="font-semibold text-gray-700 dark:text-gray-200">{ratingText}</span>
                <span>({reviewsCount})</span>
              </>
            ) : (
              <span>No ratings</span>
            )}
          </span>
        </OverlayTrigger>

        {/* Stats */}
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="flex items-center gap-1.5" title="Reviews">
            <i className="fa-solid fa-comment-dots text-[11px]" />
            {reviewsCount}
          </span>

          <span className="flex items-center gap-1.5" title="Views">
            <i className="fa-solid fa-eye text-[11px]" />
            {viewsCount}
          </span>

          <OverlayTrigger
            placement="top"
            trigger={["hover", "focus"]}
            overlay={<Tooltip id={`copy-${blog?._id}`}>{isCopied ? "Link copied!" : "Copy link"}</Tooltip>}
          >
            <button
              type="button"
              onClick={() => handleCopyLink(blog?.slug)}
              aria-label="Copy blog link"
              className={`
                flex items-center gap-1.5 transition-colors duration-200
                ${isCopied
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "hover:text-indigo-500 dark:hover:text-indigo-400"}
              `}
            >
              <i className={`fa-solid ${isCopied ? "fa-check" : "fa-link"} text-[11px]`} />
              <span className="hidden sm:inline">{isCopied ? "Copied" : "Copy"}</span>
            </button>
          </OverlayTrigger>
        </div>

        {/* Owner actions */}
        {isOwner && (
          <div className="flex items-center justify-end gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => handleEditBlog(blog._id)}
              className="
                flex items-center gap-1.5
                px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-lg
                text-emerald-600 dark:text-emerald-400
                bg-emerald-50 dark:bg-emerald-500/10
                border border-emerald-200 dark:border-emerald-500/20
                hover:bg-emerald-100 dark:hover:bg-emerald-500/20
                font-medium transition-colors duration-200
              "
            >
              <i className="fa-solid fa-pen text-[10px]" />
              Edit
            </button>

            <button
              type="button"
              onClick={() => handleConfirmationDeleteBlog(blog._id, blog?.title)}
              className="
                flex items-center gap-1.5
                px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-lg
                text-red-600 dark:text-red-400
                bg-red-50 dark:bg-red-500/10
                border border-red-200 dark:border-red-500/20
                hover:bg-red-100 dark:hover:bg-red-500/20
                font-medium transition-colors duration-200
              "
            >
              <i className="fa-solid fa-trash-can text-[10px]" />
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
};

export default BlogCard;