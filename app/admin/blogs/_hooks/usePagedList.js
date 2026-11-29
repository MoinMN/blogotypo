"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useUI } from "@context/UIContext";

// Fetches ONE page from a server action whenever `params` change.
// Stale responses (from a slower, older request) are ignored.
export default function usePagedList(fetcher, params, label = "data") {
  const { showAlert } = useUI();

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);

  const requestId = useRef(0);
  const paramsKey = JSON.stringify(params);

  const fetchList = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);

    try {
      const result = await fetcher(JSON.parse(paramsKey));

      if (id !== requestId.current) return;

      if (result.success) {
        setItems(result.data || []);
        setTotal(result.total || 0);
      } else {
        showAlert(result.msg || `Failed to fetch ${label}!`, "danger");
      }
    } catch (error) {
      console.error(`Error while fetching ${label}:`, error);
      if (id === requestId.current) {
        showAlert("Internal Server Error!", "danger");
      }
    } finally {
      if (id === requestId.current) {
        setLoading(false);
        setInitialLoad(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetcher, paramsKey]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  return { items, total, loading, initialLoad, refetch: fetchList };
}