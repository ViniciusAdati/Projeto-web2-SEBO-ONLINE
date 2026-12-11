import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchBooks } from "../services/googleBooksService";
import type { BookSearchResult } from "../services/googleBooksService";
import { useToast } from "../contexts/ToastContext";
import "../styles/AddBookPage.css";
import "../styles/BookCard.css";

// Passo 1: buscar o livro. Passo 2 (ConfirmBookDetailsPage): estado e valor da cópia.
export default function AddBookPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<BookSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();

  const handleSearch = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      setResults(await searchBooks(query.trim()));
    } catch {
      toast("Não foi possível buscar livros agora. Tente de novo.", "error");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const chooseBook = (book: BookSearchResult) =>
    navigate("/livros/confirmar-detalhes", { state: { book } });

  return (
    <div className="addbook-container-wrapper">
      <main className="addbook-container">
        <h2>Adicionar livro à estante</h2>
        <p>Busque pelo título, autor ou ISBN e escolha a edição que você tem.</p>

        <form onSubmit={handleSearch} className="addbook-search-form">
          <input
            type="text"
            placeholder="Ex.: Dom Casmurro, Tolkien, 9788535914849..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Buscando..." : "Buscar"}
          </button>
        </form>

        <div className="results-container">
          {!loading && searched && results.length === 0 && (
            <p className="list-message">Nenhum resultado para "{query}".</p>
          )}

          <div className="book-grid">
            {results.map((book) => (
              <div key={book.id} className="book-card clickable" onClick={() => chooseBook(book)}>
                <div className="book-card-image">
                  <img
                    src={book.imageUrl}
                    alt={book.title}
                    onError={(e) => (e.currentTarget.src = "/sem-capa.svg")}
                  />
                </div>
                <div className="book-card-content">
                  <h3 className="book-card-title" title={book.title}>
                    {book.title}
                  </h3>
                  <p className="book-card-author">{book.author}</p>
                  <button className="book-card-action">Escolher este</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
