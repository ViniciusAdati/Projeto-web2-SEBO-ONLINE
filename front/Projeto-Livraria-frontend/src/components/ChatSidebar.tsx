import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaTimes, FaSearch, FaUserCircle } from "react-icons/fa";
import api from "../services/api";
import { getConversations, initiateChatApi } from "../services/chatService";
import type { IConversation } from "../services/chatService";
import { useAuth } from "../hooks/useAuth";
import { useToast, errorMessage } from "../contexts/ToastContext";
import "../styles/ChatSidebar.css";

interface CommunityUser {
  id: number;
  name: string;
}

interface ChatSidebarProps {
  onClose: () => void;
}

// Painel lateral: conversas em andamento e membros para iniciar uma nova.
export const ChatSidebar: React.FC<ChatSidebarProps> = ({ onClose }) => {
  const [conversations, setConversations] = useState<IConversation[]>([]);
  const [users, setUsers] = useState<CommunityUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();
  const toast = useToast();
  const { user: me } = useAuth();

  useEffect(() => {
    Promise.all([getConversations(), api.get<CommunityUser[]>("/users/community")])
      .then(([convs, community]) => {
        setConversations(convs);
        setUsers(community.data.filter((u) => u.id !== me?.id));
      })
      .catch(() => toast("Não foi possível carregar as conversas.", "error"))
      .finally(() => setLoading(false));
  }, [me, toast]);

  const term = searchTerm.toLowerCase();
  const filteredConvs = conversations.filter((c) =>
    c.outroUsuarioNome.toLowerCase().includes(term)
  );
  const talkingTo = new Set(conversations.map((c) => c.outroUsuarioId));
  const filteredUsers = users.filter(
    (u) => !talkingTo.has(u.id) && u.name.toLowerCase().includes(term)
  );

  const open = (negociacaoId: number) => {
    onClose();
    navigate(`/chat/${negociacaoId}`);
  };

  const startChat = async (otherUserId: number) => {
    try {
      const { negociacaoId } = await initiateChatApi(otherUserId);
      open(negociacaoId);
    } catch (err) {
      toast(errorMessage(err, "Não foi possível iniciar a conversa."), "error");
    }
  };

  return (
    <div className="chat-sidebar-overlay" onClick={onClose}>
      <div className="chat-sidebar" onClick={(e) => e.stopPropagation()}>
        <div className="chat-sidebar-header">
          <h2>Conversas</h2>
          <button onClick={onClose} className="close-button" title="Fechar">
            <FaTimes />
          </button>
        </div>

        <div className="chat-sidebar-search">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Buscar pessoa..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="chat-user-list">
          {loading && <p className="chat-sidebar-note">Carregando...</p>}

          {!loading && filteredConvs.length > 0 && (
            <p className="chat-sidebar-section">Em andamento</p>
          )}
          {filteredConvs.map((c) => (
            <div key={c.negociacaoId} className="chat-user-item" onClick={() => open(c.negociacaoId)}>
              <FaUserCircle size={35} className="user-avatar-placeholder" />
              <div className="chat-user-text">
                <span className="user-name">{c.outroUsuarioNome}</span>
                <span className="chat-last-message">
                  {c.ultimaMensagem || "Nenhuma mensagem ainda"}
                </span>
              </div>
            </div>
          ))}

          {!loading && filteredUsers.length > 0 && (
            <p className="chat-sidebar-section">Iniciar nova conversa</p>
          )}
          {filteredUsers.map((u) => (
            <div key={u.id} className="chat-user-item" onClick={() => startChat(u.id)}>
              <FaUserCircle size={35} className="user-avatar-placeholder" />
              <span className="user-name">{u.name}</span>
            </div>
          ))}

          {!loading && filteredConvs.length === 0 && filteredUsers.length === 0 && (
            <p className="chat-sidebar-note">Ninguém encontrado.</p>
          )}
        </div>
      </div>
    </div>
  );
};
