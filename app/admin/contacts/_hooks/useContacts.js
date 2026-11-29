"use client";

import { useCallback, useEffect, useState } from "react";
import { useUI } from "@context/UIContext";
import { getContacts } from "@actions/admin/contact/getContacts";

// Loads all contacts once. `refetch` refreshes silently (no skeleton).
export default function useContacts() {
  const { showAlert } = useUI();

  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchContacts = useCallback(async () => {
    try {
      const result = await getContacts();

      if (result.success) {
        setContacts(result.data || []);
        return;
      }

      showAlert(result.msg || "Failed to fetch contacts!", "danger");
    } catch (error) {
      console.error("Error while fetching contacts:", error);
      showAlert("Internal Server Error!", "danger");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  return { contacts, loading, refetch: fetchContacts };
}