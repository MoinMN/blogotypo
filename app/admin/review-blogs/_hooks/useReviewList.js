"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getReviewBlogs } from "@actions/admin/blog/getReviewBlogs";

export default function useReviewList(filters) {
  const [blogs, setBlogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);
  const reqId = useRef(0);

  const filtersKey = JSON.stringify(filters);

  const fetchData = useCallback(async () => {
    const id = ++reqId.current;
    setLoading(true);
    try {
      const result = await getReviewBlogs(JSON.parse(filtersKey));

      if (id !== reqId.current) return; // a newer request is running
      if (result?.success) {
        setBlogs(result.blogs || []);
        setTotal(result.total || 0);
      } else {
        console.error(result?.msg);
        setBlogs([]);
        setTotal(0);
      }
    } catch (e) {
      console.error(e);
    } finally {
      if (id === reqId.current) {
        setLoading(false);
        setInitialLoad(false);
      }
    }
  }, [filtersKey]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { blogs, total, loading, initialLoad, refetch: fetchData };
}