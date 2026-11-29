"use client";

import { getBlogCategories } from "@actions/admin/blog/getBlogCategories";
import { useEffect, useState } from "react";

// Loads the category list once, for the filter dropdown.
export default function useBlogCategories() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let active = true;

    getBlogCategories()
      .then((result) => {
        if (active && result.success) setCategories(result.data || []);
      })
      .catch((error) => console.error("Error while fetching categories:", error));

    return () => {
      active = false;
    };
  }, []);

  return categories;
}