"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useUI } from "@context/UIContext";
import { getUsers } from "@actions/admin/user/getUser";

// Fetches ONE page of users whenever the filters change.
export default function useUsers(filters) {
  const { showAlert } = useUI();

  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [initialLoad, setInitialLoad] = useState(true);

  const requestId = useRef(0);
  const { text, page, limit, verified, banned, provider } = filters;

  const fetchUsers = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);

    try {
      const result = await getUsers({
        text,
        page,
        limit,
        verified,
        banned,
        provider,
      });

      if (id !== requestId.current) return; // a newer request is in flight

      if (result.success) {
        setUsers(result.data || []);
        setTotal(result.total || 0);
      } else {
        showAlert(result.msg || "Failed to fetch users!", "danger");
      }
    } catch (error) {
      console.log("Error while fetching users data:", error);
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
  }, [text, page, limit, verified, banned, provider]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return { users, total, loading, initialLoad, refetch: fetchUsers };
}