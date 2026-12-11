import axios from "axios";

const api = axios.create({
  baseURL: "/api",
});

// Envia o token de login em toda requisição.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Token expirado ou inválido: limpa a sessão e volta para o login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRoute = error.config?.url?.startsWith("/auth/");
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("authUser");
      window.location.assign("/login");
    }
    return Promise.reject(error);
  }
);

export default api;
