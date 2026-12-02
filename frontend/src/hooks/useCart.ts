import { useState } from "react";
import type { DraftItem } from "../types";

export function useCart() {
  const [draftItems, setDraftItems] = useState<DraftItem[]>([]);

  function addToDraft(item: DraftItem) {
    setDraftItems((prev) => {
      const existing = prev.find((i) => i.variant_id === item.variant_id);
      if (existing) {
        return prev.map((i) =>
          i.variant_id === item.variant_id
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        );
      }
      return [...prev, item];
    });
  }

  function removeFromDraft(variant_id: number) {
    setDraftItems((prev) => prev.filter((i) => i.variant_id !== variant_id));
  }

  function clearDraft() {
    setDraftItems([]);
  }

  return {
    draftItems,
    addToDraft,
    removeFromDraft,
    clearDraft,
  };
}
