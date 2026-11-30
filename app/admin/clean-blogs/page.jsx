import { createMetadata } from "@lib/metadataClient";
import BannedBlogsCleanup from "./_components/CleanBlogsPage";

export const metadata = createMetadata({
  title: "Admin Clean Blog Management - Blogotypo",
  description:
    "Clean banned blogs from the Blogotypo admin dashboard with advanced content moderation controls.",
  slug: "/admin/clean-blogs",
  robots: { index: false, follow: false },
});

const AdminBlogs = () => <BannedBlogsCleanup />;

export default AdminBlogs;