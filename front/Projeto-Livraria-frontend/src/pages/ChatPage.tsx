import React, { useState, useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getChatHistoryApi, getConversations } from "../services/chatService";
import type { IChatMessage } from "../services/chatService";
import { errorMessage } from "../contexts/ToastContext";
import "../styles/ChatPage.css";

export function ChatPage() {
  const { negociacaoId } = useParams<{ negociacaoId: string }>();
  const { user, socket } = useAuth();
  const [messages, setMessages] = useState<IChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [other, setOther] = useState<{ id: number; nome: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  // Histórico e nome da outra pessoa
  useEffect(() => {
    if (!negociacaoId) return;
    setLoading(true);
    setError(null);
    Promise.all([getChatHistoryApi(negociacaoId), getConversations()])
      .then(([history, conversations]) => {
        setMessages(history);
        const conv = conversations.find((c) => c.negociacaoId === Number(negociacaoId));
        if (conv) setOther({ id: conv.outroUsuarioId, nome: conv.outroUsuarioNome });
      })
      .catch((err) => setError(errorMessage(err, "Não foi possível abrir a conversa.")))
      .finally(() => setLoading(false));
  }, [negociacaoId]);

  // Mensagens em tempo real
  useEffect(() => {
    if (!socket || !negociacaoId) return;
    const join = () => socket.emit("join_room", negociacaoId);
    join();
    socket.on("connect", join); // entra de novo na sala se a conexão cair
    const onMessage = (data: IChatMessage & { negociacaoId: number }) => {
      if (Number(data.negociacaoId) === Number(negociacaoId)) {
        setMessages((prev) => [...prev, data]);
      }
    };
    socket.on("receive_message", onMessage);
    return () => {
      socket.off("connect", join);
      socket.off("receive_message", onMessage);
    };
  }, [socket, negociacaoId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const conteudo = newMessage.trim();
    if (!conteudo || !socket || !user || !negociacaoId) return;

    socket.emit("send_message", {
      negociacaoId: Number(negociacaoId),
      remetente_nome: user.nome,
      conteudo,
    });
    // Mostra na hora para quem enviou; o servidor repassa para a outra pessoa.
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        remetente_id: user.id,
        remetente_nome: user.nome,
        conteudo,
        timestamp: new Date().toISOString(),
      },
    ]);
    setNewMessage("");
  };

  if (loading) return <p className="list-message chat-page-container">Carregando conversa...</p>;
  if (error) return <p className="list-message chat-page-container">{error}</p>;

  return (
    <div className="chat-page-container">
      <div className="chat-window">
        <div className="chat-header">
          <h3>
            {other ? (
              <>
                Conversa com <Link to={`/perfil/${other.id}`}>{other.nome}</Link>
              </>
            ) : (
              "Negociação"
            )}
          </h3>
        </div>
        <div className="chat-body">
          {messages.length === 0 && (
            <p className="chat-empty">Diga oi e combine a troca!</p>
          )}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`message-bubble ${msg.remetente_id === user?.id ? "sent" : "received"}`}
            >
              <strong>{msg.remetente_nome}</strong>
              <p>{msg.conteudo}</p>
              <span className="timestamp">
                {new Date(msg.timestamp).toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
          ))}
          <div ref={endRef} />
        </div>
        <form className="chat-footer" onSubmit={handleSend}>
          <input
            type="text"
            placeholder="Digite sua mensagem..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <button type="submit">Enviar</button>
        </form>
      </div>
    </div>
  );
}

export default ChatPage;
