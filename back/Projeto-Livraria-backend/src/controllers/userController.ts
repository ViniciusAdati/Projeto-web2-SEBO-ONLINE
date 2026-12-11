import { Request, Response } from "express";
import * as userService from "../services/userService";
import { CustomRequest } from "../middleware/authMiddleware";

// Função existente
export const getPublicUsers = async (req: Request, res: Response) => {
  try {
    const users = await userService.getAllUsersPublic();
    res.status(200).json(users);
  } catch (error: any) {
    console.error("[userController:getPublicUsers] Erro:", error); // Adicionado console.error
    res.status(500).json({ message: error.message });
  }
};

// Função existente
export const getPublicUserById = async (req: Request, res: Response) => {
  try {
    const userId = parseInt(req.params.id, 10);
    if (isNaN(userId)) {
      return res.status(400).json({ message: "ID de usuário inválido." });
    }
    const user = await userService.getUserByIdPublic(userId);
    res.status(200).json(user);
  } catch (error: any) {
    console.error("[userController:getPublicUserById] Erro:", error); // Adicionado console.error
    if (error.message === "Usuário não encontrado.") {
      return res.status(404).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};

// --- NOVA FUNÇÃO CONTROLLER ---
export const getCommunityUsers = async (req: Request, res: Response) => {
  try {
    // Chama a nova função do service
    const users = await userService.getAllCommunityUsers();
    res.status(200).json(users);
  } catch (error: any) {
    console.error(
      "[userController:getCommunityUsers] Erro ao buscar usuários da comunidade:",
      error
    ); // Log do erro
    res
      .status(500)
      .json({ message: error.message || "Erro interno ao buscar usuários." });
  }
};
// --- FIM DA NOVA FUNÇÃO ---

// --- Rotas do usuário logado (/api/users/me) ---

export const getMe = async (req: CustomRequest, res: Response) => {
  try {
    const user = await userService.getMyProfile(req.user!.id);
    res.status(200).json(user);
  } catch (error: any) {
    res.status(404).json({ message: error.message });
  }
};

export const updateMe = async (req: CustomRequest, res: Response) => {
  const { nome, cidade, estado } = req.body ?? {};
  if (!nome || typeof nome !== "string" || !nome.trim()) {
    return res.status(400).json({ message: "O nome é obrigatório." });
  }
  try {
    const user = await userService.updateMyProfile(req.user!.id, {
      nome: nome.trim(),
      cidade: typeof cidade === "string" ? cidade.trim() : null,
      estado: typeof estado === "string" ? estado.trim() : null,
    });
    res.status(200).json(user);
  } catch (error: any) {
    console.error("[userController:updateMe] Erro:", error);
    res.status(500).json({ message: "Não foi possível salvar o perfil." });
  }
};

export const getMyStats = async (req: CustomRequest, res: Response) => {
  try {
    const stats = await userService.getMyStats(req.user!.id);
    res.status(200).json(stats);
  } catch (error: any) {
    console.error("[userController:getMyStats] Erro:", error);
    res.status(500).json({ message: "Não foi possível carregar o painel." });
  }
};
