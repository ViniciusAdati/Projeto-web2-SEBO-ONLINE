import { createContext, useState, useEffect, useCallback } from "react";
import type { ReactNode } from "react";
import { io, Socket } from "socket.io-client";
import { login as apiLogin } from "../services/authService";

export interface Notification {
  id: string;
  senderName: string;
  negociacaoId: number;
  timestamp: string;
}

export interface User {
  id: number;
  nome: string;
  email: string;
  cidade?: string | null;
  estado?: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  socket: Socket | null;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
  unreadCount: number;
  notifications: Notification[];
  markAsRead: () => void;
}

export const AuthContext = createContext<AuthContextType>(null!);

// Lê a sessão salva já na primeira renderização, para não "piscar" a tela de login.
function readStoredSession(): { user: User | null; token: string | null } {
  try {
    const token = localStorage.getItem("authToken");
    const user = JSON.parse(localStorage.getItem("authUser") || "null");
    if (token && user?.id && user?.nome) return { user, token };
  } catch {
    /* sessão inválida: ignora */
  }
  localStorage.removeItem("authToken");
  localStorage.removeItem("authUser");
  return { user: null, token: null };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session] = useState(readStoredSession);
  const [user, setUser] = useState<User | null>(session.user);
  const [token, setToken] = useState<string | null>(session.token);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Um socket por sessão, autenticado com o mesmo JWT da API.
  useEffect(() => {
    if (!token) return;
    const s = io({
      path: "/api/socket.io",
      auth: { token },
      transports: ["websocket", "polling"],
    });
    s.on("new_message_notification", (data: any) => {
      setNotifications((prev) =>
        [
          {
            id: String(data.messageId ?? Date.now()),
            senderName: data.remetente_nome || "Alguém",
            negociacaoId: data.negociacaoId,
            timestamp: data.timestamp || new Date().toISOString(),
          },
          ...prev,
        ].slice(0, 20)
      );
      setUnreadCount((n) => n + 1);
    });
    s.on("connect_error", (err) => console.error("[Socket]", err.message));
    setSocket(s);
    return () => {
      s.disconnect();
      setSocket(null);
    };
  }, [token]);

  const login = async (email: string, senha: string) => {
    const response = await apiLogin(email, senha);
    localStorage.setItem("authToken", response.token);
    localStorage.setItem("authUser", JSON.stringify(response.usuario));
    setUser(response.usuario);
    setToken(response.token);
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    setUser(null);
    setToken(null);
    setNotifications([]);
    setUnreadCount(0);
  };

  const updateUser = useCallback((data: Partial<User>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...data };
      localStorage.setItem("authUser", JSON.stringify(next));
      return next;
    });
  }, []);

  const markAsRead = useCallback(() => setUnreadCount(0), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        socket,
        login,
        logout,
        updateUser,
        unreadCount,
        notifications,
        markAsRead,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
