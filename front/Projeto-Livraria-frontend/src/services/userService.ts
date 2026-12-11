import api from "./api";

export interface IUserPublic {
  id: number;
  nome: string;
  data_cadastro: string;
  cidade: string | null;
  estado: string | null;
}

export interface IMyProfile extends IUserPublic {
  email: string;
}

export interface IMyStats {
  minhaEstante: number;
  listaDesejos: number;
  conversas: number;
  disponiveis: number;
}

export const getUserById = async (userId: string): Promise<IUserPublic> => {
  const response = await api.get<IUserPublic>(`/users/${userId}`);
  return response.data;
};

export const getMyProfile = async (): Promise<IMyProfile> => {
  const response = await api.get<IMyProfile>("/users/me");
  return response.data;
};

export const updateMyProfile = async (data: {
  nome: string;
  cidade: string;
  estado: string;
}): Promise<IMyProfile> => {
  const response = await api.put<IMyProfile>("/users/me", data);
  return response.data;
};

export const getMyStats = async (): Promise<IMyStats> => {
  const response = await api.get<IMyStats>("/users/me/stats");
  return response.data;
};
