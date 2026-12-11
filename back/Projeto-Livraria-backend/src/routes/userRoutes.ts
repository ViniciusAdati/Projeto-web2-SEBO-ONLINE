import { Router } from "express";
import {
  getPublicUsers,
  getPublicUserById,
  getCommunityUsers,
  getMe,
  updateMe,
  getMyStats,
} from "../controllers/userController";
import { authMiddleware } from "../middleware/authMiddleware";

const router = Router();

router.get("/list", getPublicUsers);
router.get("/community", getCommunityUsers);

// Usuário logado (precisa vir antes de "/:id")
router.get("/me", authMiddleware, getMe);
router.put("/me", authMiddleware, updateMe);
router.get("/me/stats", authMiddleware, getMyStats);

router.get("/:id", getPublicUserById);

export default router;
