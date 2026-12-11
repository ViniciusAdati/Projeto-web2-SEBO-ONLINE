import api from "./api";

export interface IChatMessage {
  id: number;
  remetente_id: number;
  remetente_nome: string;
  conteudo: string;
  timestamp: string;
}

export interface IConversation {
  negociacaoId: number;
  outroUsuarioId: number;
  outroUsuarioNome: string;
  ultimaMensagem: string | null;
  ultimaData: string | null;
}

export const initiateChatApi = async (
  otherUserId: number | string
): Promise<{ negociacaoId: number }> => {
  const response = await api.post<{ negociacaoId: number }>("/chat/initiate", {
    otherUserId: Number(otherUserId),
  });
  return response.data;
};

export const getChatHistoryApi = async (
  negociacaoId: string
): Promise<IChatMessage[]> => {
  const response = await api.get<IChatMessage[]>(
    `/chat/history/${negociacaoId}`
  );
  return response.data;
};

export const getConversations = async (): Promise<IConversation[]> => {
  const response = await api.get<IConversation[]>("/chat/conversations");
  return response.data;
};
