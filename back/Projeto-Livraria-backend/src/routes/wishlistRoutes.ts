import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware";
import {
  toggleFavorite,
  getWishlist,
  getWishlistItems,
} from "../controllers/wishlistController";

const router = Router();

router.get("/", authMiddleware, getWishlist); // { wishlist: [ids] }
router.get("/items", authMiddleware, getWishlistItems); // itens completos
router.post("/toggle", authMiddleware, toggleFavorite);

export default router;
