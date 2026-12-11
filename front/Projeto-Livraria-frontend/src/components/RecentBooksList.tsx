import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useWishlist } from "../hooks/useWishlist";
import { useToast, errorMessage } from "../contexts/ToastContext";
import api from "../services/api";
import { initiateChatApi } from "../services/chatService";
import type { IBookInventory } from "../services/inventoryService";
import { BookCard } from "./BookCard";
import "../styles/RecentBooksList.css";

export function RecentBooksList() {
  const [books, setBooks] = useState<IBookInventory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const wishlist = useWishlist();

  useEffect(() => {
    api
      .get<IBookInventory[]>("/inventory/recent")
      .then((response) => setBooks(response.data))
      .catch((err) => setError(errorMessage(err, "Erro ao carregar livros recentes.")))
      .finally(() => setLoading(false));
  }, []);

  // Clicar no livro de outra pessoa abre a conversa com o dono.
  const startTrade = async (book: IBookInventory) => {
    try {
      const { negociacaoId } = await initiateChatApi(book.usuario_id);
      navigate(`/chat/${negociacaoId}`);
    } catch (err) {
      toast(errorMessage(err, "Não foi possível iniciar a conversa."), "error");
    }
  };

  const renderBody = () => {
    if (loading) return <p className="list-message">Carregando...</p>;
    if (error) return <p className="list-message">{error}</p>;
    if (books.length === 0)
      return (
        <p className="list-message">
          Nenhum livro cadastrado ainda. <Link to="/livros/adicionar">Adicione o primeiro!</Link>
        </p>
      );

    return (
      <div className="book-grid">
        {books.map((book) => {
          const isMine = book.usuario_id === user?.id;
          return (
            <BookCard
              key={book.inventario_id}
              book={book}
              isFavorited={wishlist.isFavorited(book.inventario_id)}
              onToggleFavorite={
                isMine ? undefined : () => wishlist.toggle(book.inventario_id, book.titulo)
              }
              footer={
                <>
                  <span className="book-card-owner">
                    {isMine ? (
                      "Seu livro"
                    ) : (
                      <>
                        de <Link to={`/perfil/${book.usuario_id}`}>{book.nome_usuario}</Link>
                      </>
                    )}
                  </span>
                  {isMine ? (
                    <button
                      className="book-card-action secondary"
                      onClick={() => navigate("/minha-estante")}
                    >
                      Ver na estante
                    </button>
                  ) : (
                    <button className="book-card-action" onClick={() => startTrade(book)}>
                      Propor troca
                    </button>
                  )}
                </>
              }
            />
          );
        })}
      </div>
    );
  };

  return (
    <div className="recent-books-container">
      <h2 className="recent-books-title">Adicionados recentemente</h2>
      {renderBody()}
    </div>
  );
}

export default RecentBooksList;
