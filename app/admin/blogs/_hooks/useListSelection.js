"use client";

import { useState } from "react";

// Selected ids are kept while you change pages; "select all" targets the
// items currently on screen.
export default function useListSelection(visibleItems) {
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selected, setSelected] = useState([]);

  const visibleIds = visibleItems.map((item) => item._id);
  const allSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selected.includes(id));

  const toggle = (id) =>
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const toggleAll = () =>
    setSelected((prev) =>
      allSelected
        ? prev.filter((id) => !visibleIds.includes(id))
        : [...new Set([...prev, ...visibleIds])]
    );

  const reset = () => {
    setSelected([]);
    setIsSelectionMode(false);
  };

  return {
    isSelectionMode,
    startSelection: () => setIsSelectionMode(true),
    selected,
    allSelected,
    toggle,
    toggleAll,
    reset,
  };
}