import api from "./api";
import type { IBookInventory } from "./inventoryService";

// IDs (inventario_id) dos livros que o usuário marcou com coração.
export const getWishlistIds = async (): Promise<number[]> => {
  const response = await api.get<{ wishlist: number[] }>("/wishlist");
  return response.data.wishlist ?? [];
};

// Livros completos da lista de desejos.
export const getWishlistItems = async (): Promise<IBookInventory[]> => {
  const response = await api.get<IBookInventory[]>("/wishlist/items");
  return response.data;
};

export const toggleWishlist = async (
  inventarioId: number
): Promise<{ isFavorited: boolean }> => {
  const response = await api.post("/wishlist/toggle", { inventarioId });
  return response.data;
};
