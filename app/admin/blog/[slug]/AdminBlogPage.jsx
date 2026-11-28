"use client";

import ViewBlog from "@components/ViewBlog";
import { useEffect, useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { getBlogBySlug } from "@actions/blog/get/getBlogBySlug";

const AdminBlogPage = () => {
  const [blogData, setBlogData] = useState({});
  const [loading, setLoading] = useState(true);

  const params = useParams();

  const slug = useMemo(() => {
    return params?.slug || "";
  }, [params]);


  const fetchBlogData = async (currentSlug) => {
    if (!currentSlug) return;

    try {
      setLoading(true);

      const result = await getBlogBySlug(currentSlug);

      if (result.success) {
        setBlogData(result.data || {});
      } else {
        console.error(result.msg);
        setBlogData({});
      }
    } catch (error) {
      console.log("Error while fetching blogs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!slug) return;
    fetchBlogData(slug);
  }, [slug]);

  return (
    <ViewBlog
      blogData={blogData}
      fetchBlogData={() => fetchBlogData(slug)}
      loading={loading}
    />
  );
}

export default AdminBlogPage
