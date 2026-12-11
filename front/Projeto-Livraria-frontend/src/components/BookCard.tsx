import type { ReactNode } from "react";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import type { IBookInventory } from "../services/inventoryService";
import "../styles/BookCard.css";

interface BookCardProps {
  book: IBookInventory;
  onClick?: () => void;
  isFavorited?: boolean;
  onToggleFavorite?: () => void;
  footer?: ReactNode; // texto ou botões extras no rodapé do card
  topRight?: ReactNode; // ação no canto (ex.: remover)
}

export const formatPrice = (value: number | string) =>
  Number(value).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function BookCard({
  book,
  onClick,
  isFavorited,
  onToggleFavorite,
  footer,
  topRight,
}: BookCardProps) {
  return (
    <div
      className={`book-card ${onClick ? "clickable" : ""}`}
      onClick={onClick}
    >
      <div className="book-card-image">
        <img
          src={book.url_capa || "/sem-capa.svg"}
          alt={book.titulo}
          onError={(e) => (e.currentTarget.src = "/sem-capa.svg")}
        />
        <span className={`book-card-tag ${book.estado_conservacao}`}>
          {book.estado_conservacao}
        </span>
        {onToggleFavorite && (
          <button
            type="button"
            className={`favorite-btn ${isFavorited ? "favorited" : ""}`}
            title={isFavorited ? "Remover da lista de desejos" : "Adicionar à lista de desejos"}
            aria-pressed={!!isFavorited}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite();
            }}
          >
            {isFavorited ? <FaHeart /> : <FaRegHeart />}
          </button>
        )}
        {topRight}
      </div>
      <div className="book-card-content">
        <h3 className="book-card-title" title={book.titulo}>
          {book.titulo}
        </h3>
        <p className="book-card-author">{book.autor || "Autor desconhecido"}</p>
        <div className="book-card-price">
          <span className="new-price">{formatPrice(book.valor_troca)}</span>
        </div>
        {footer}
      </div>
    </div>
  );
}

export default BookCard;
