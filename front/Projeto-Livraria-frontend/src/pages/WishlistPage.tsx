import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getWishlistItems, toggleWishlist } from "../services/wishlistService";
import { initiateChatApi } from "../services/chatService";
import type { IBookInventory } from "../services/inventoryService";
import { BookCard } from "../components/BookCard";
import { useToast, errorMessage } from "../contexts/ToastContext";
import "../styles/MyShelfPage.css";

export function WishlistPage() {
  const [items, setItems] = useState<IBookInventory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    getWishlistItems()
      .then(setItems)
      .catch((err) => setError(errorMessage(err, "Não foi possível carregar a lista.")))
      .finally(() => setLoading(false));
  }, []);

  const remove = async (book: IBookInventory) => {
    try {
      await toggleWishlist(book.inventario_id);
      setItems((prev) => prev.filter((b) => b.inventario_id !== book.inventario_id));
      toast(`"${book.titulo}" saiu da lista de desejos.`, "success");
    } catch (err) {
      toast(errorMessage(err), "error");
    }
  };

  const startTrade = async (book: IBookInventory) => {
    try {
      const { negociacaoId } = await initiateChatApi(book.usuario_id);
      navigate(`/chat/${negociacaoId}`);
    } catch (err) {
      toast(errorMessage(err, "Não foi possível iniciar a conversa."), "error");
    }
  };

  const renderContent = () => {
    if (loading) return <p className="list-message">Carregando...</p>;
    if (error) return <p className="list-message">{error}</p>;
    if (items.length === 0)
      return (
        <p className="list-message">
          Nenhum livro na lista ainda. Toque no coração de um livro na{" "}
          <Link to="/">página inicial</Link> para guardá-lo aqui.
        </p>
      );
    return (
      <div className="book-grid">
        {items.map((book) => (
          <BookCard
            key={book.inventario_id}
            book={book}
            isFavorited
            onToggleFavorite={() => remove(book)}
            footer={
              <>
                <span className="book-card-owner">
                  de <Link to={`/perfil/${book.usuario_id}`}>{book.nome_usuario}</Link>
                </span>
                <button className="book-card-action" onClick={() => startTrade(book)}>
                  Propor troca
                </button>
              </>
            }
          />
        ))}
      </div>
    );
  };

  return (
    <div className="list-wrapper">
      <h2 className="shelf-title">Lista de Desejos</h2>
      <p className="page-subtitle">Livros de outros leitores que você quer conseguir.</p>
      {renderContent()}
    </div>
  );
}

export default WishlistPage;
