import { createMetadata } from "@lib/metadataClient";
import ReviewBlogsPage from "./_components/ReviewBlogsPage";

export const metadata = createMetadata({
  title: "Admin Review Blog Management - Blogotypo",
  description:
    "Review blogs from the Blogotypo admin dashboard with advanced content moderation controls.",
  slug: "/admin/review-blogs",
  robots: { index: false, follow: false },
});

const AdminReviewBlogs = () => <ReviewBlogsPage />;

export default AdminReviewBlogs;