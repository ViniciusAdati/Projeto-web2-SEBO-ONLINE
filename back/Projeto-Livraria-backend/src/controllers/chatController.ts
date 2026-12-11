import { Response } from "express";
import { CustomRequest } from "../middleware/authMiddleware";
import * as chatService from "../services/chatService";

export const initiateChat = async (req: CustomRequest, res: Response) => {
  try {
    const myUserId = req.user!.id;
    const otherUserId = Number(req.body?.otherUserId);

    if (!otherUserId || myUserId === otherUserId) {
      return res
        .status(400)
        .json({ message: "ID de usuário receptor inválido." });
    }

    const negociacaoId = await chatService.findOrCreateNegociacao(
      myUserId,
      otherUserId
    );
    res.status(200).json({ negociacaoId });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getHistory = async (req: CustomRequest, res: Response) => {
  try {
    const negociacaoId = parseInt(req.params.negociacaoId as string, 10);
    if (isNaN(negociacaoId)) {
      return res.status(400).json({ message: "Negociação inválida." });
    }
    // Só quem participa da conversa pode ler as mensagens.
    if (!(await chatService.isParticipant(negociacaoId, req.user!.id))) {
      return res
        .status(403)
        .json({ message: "Você não participa desta conversa." });
    }
    const messages = await chatService.getMessageHistory(negociacaoId);
    res.status(200).json(messages);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getConversations = async (req: CustomRequest, res: Response) => {
  try {
    const conversations = await chatService.listConversations(req.user!.id);
    res.status(200).json(conversations);
  } catch (error: any) {
    console.error("[chatController:getConversations] Erro:", error);
    res.status(500).json({ message: "Erro ao carregar as conversas." });
  }
};
