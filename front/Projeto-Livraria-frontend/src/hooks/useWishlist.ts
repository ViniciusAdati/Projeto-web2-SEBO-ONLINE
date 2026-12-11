import { useCallback, useEffect, useState } from "react";
import { getWishlistIds, toggleWishlist } from "../services/wishlistService";
import { useAuth } from "./useAuth";
import { useToast, errorMessage } from "../contexts/ToastContext";

// Guarda os ids favoritados e alterna o coração de um livro.
export function useWishlist() {
  const { user } = useAuth();
  const toast = useToast();
  const [ids, setIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!user) return;
    getWishlistIds()
      .then((list) => setIds(new Set(list)))
      .catch(() => {});
  }, [user]);

  const toggle = useCallback(
    async (inventarioId: number, titulo?: string) => {
      try {
        const { isFavorited } = await toggleWishlist(inventarioId);
        setIds((prev) => {
          const next = new Set(prev);
          if (isFavorited) next.add(inventarioId);
          else next.delete(inventarioId);
          return next;
        });
        toast(
          isFavorited
            ? `"${titulo ?? "Livro"}" foi para a lista de desejos.`
            : `"${titulo ?? "Livro"}" saiu da lista de desejos.`,
          "success"
        );
        return isFavorited;
      } catch (err) {
        toast(errorMessage(err, "Não foi possível atualizar a lista."), "error");
        return undefined;
      }
    },
    [toast]
  );

  return { isFavorited: (id: number) => ids.has(id), toggle };
}
