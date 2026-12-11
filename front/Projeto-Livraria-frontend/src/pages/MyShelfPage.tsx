import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { FaTimes } from "react-icons/fa";
import { getMyBooks, deleteMyBook } from "../services/inventoryService";
import type { IBookInventory } from "../services/inventoryService";
import { BookCard } from "../components/BookCard";
import { useToast, errorMessage } from "../contexts/ToastContext";
import "../styles/MyShelfPage.css";

export function MyShelfPage() {
  const [myBooks, setMyBooks] = useState<IBookInventory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    getMyBooks()
      .then(setMyBooks)
      .catch((err) => setError(errorMessage(err, "Não foi possível carregar sua estante.")))
      .finally(() => setLoading(false));
  }, []);

  const handleRemoveBook = async (book: IBookInventory) => {
    if (!window.confirm(`Remover "${book.titulo}" da sua estante?`)) return;
    try {
      await deleteMyBook(book.inventario_id);
      setMyBooks((prev) => prev.filter((b) => b.inventario_id !== book.inventario_id));
      toast(`"${book.titulo}" foi removido da estante.`, "success");
    } catch (err) {
      toast(errorMessage(err, "Não foi possível remover o livro."), "error");
    }
  };

  const renderContent = () => {
    if (loading) return <p className="list-message">Carregando sua estante...</p>;
    if (error) return <p className="list-message">{error}</p>;
    if (myBooks.length === 0)
      return (
        <p className="list-message">
          Sua estante está vazia. <Link to="/livros/adicionar">Adicione um livro</Link> para
          começar a trocar.
        </p>
      );
    return (
      <div className="book-grid">
        {myBooks.map((book) => (
          <BookCard
            key={book.inventario_id}
            book={book}
            topRight={
              <button
                className="book-card-remove"
                title="Remover da estante"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveBook(book);
                }}
              >
                <FaTimes />
              </button>
            }
            footer={
              book.descricao_usuario ? (
                <span className="book-card-owner">{book.descricao_usuario}</span>
              ) : null
            }
          />
        ))}
      </div>
    );
  };

  return (
    <div className="list-wrapper">
      <div className="page-header">
        <h2 className="shelf-title">Minha Estante</h2>
        <Link to="/livros/adicionar" className="page-header-action">
          + Adicionar livro
        </Link>
      </div>
      {renderContent()}
    </div>
  );
}

export default MyShelfPage;
