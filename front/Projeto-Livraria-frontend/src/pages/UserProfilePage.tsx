import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { FaMapMarkerAlt, FaUserCircle } from "react-icons/fa";
import { getUserById } from "../services/userService";
import { getBooksForPublicProfile } from "../services/inventoryService";
import { initiateChatApi } from "../services/chatService";
import type { IUserPublic } from "../services/userService";
import type { IBookInventory } from "../services/inventoryService";
import { BookCard } from "../components/BookCard";
import { useAuth } from "../hooks/useAuth";
import { useWishlist } from "../hooks/useWishlist";
import { useToast, errorMessage } from "../contexts/ToastContext";
import "../styles/MyShelfPage.css";
import "../styles/UserProfilePage.css";

export function UserProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const { user: me } = useAuth();
  const wishlist = useWishlist();
  const [profile, setProfile] = useState<IUserPublic | null>(null);
  const [books, setBooks] = useState<IBookInventory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isMe = Number(id) === me?.id;

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    Promise.all([getUserById(id), getBooksForPublicProfile(id)])
      .then(([userData, userBooks]) => {
        setProfile(userData);
        setBooks(userBooks);
      })
      .catch((err) => setError(errorMessage(err, "Usuário não encontrado.")))
      .finally(() => setLoading(false));
  }, [id]);

  const handleStartChat = async () => {
    try {
      const { negociacaoId } = await initiateChatApi(id!);
      navigate(`/chat/${negociacaoId}`);
    } catch (err) {
      toast(errorMessage(err, "Não foi possível iniciar a conversa."), "error");
    }
  };

  if (loading) return <p className="list-message list-wrapper">Carregando perfil...</p>;
  if (error || !profile)
    return <p className="list-message list-wrapper">{error || "Usuário não encontrado."}</p>;

  const local = [profile.cidade, profile.estado].filter(Boolean).join(" - ");

  return (
    <div className="list-wrapper">
      <section className="profile-header">
        <FaUserCircle className="profile-avatar" />
        <div className="profile-info">
          <h1>{profile.nome}</h1>
          <p>
            {local && (
              <>
                <FaMapMarkerAlt /> {local} ·{" "}
              </>
            )}
            Membro desde {new Date(profile.data_cadastro).toLocaleDateString("pt-BR")}
          </p>
        </div>
        {isMe ? (
          <Link to="/configuracoes" className="page-header-action">
            Editar perfil
          </Link>
        ) : (
          <button className="page-header-action" onClick={handleStartChat}>
            Conversar com {profile.nome.split(" ")[0]}
          </button>
        )}
      </section>

      <h2 className="shelf-title">
        {isMe ? "Seus livros disponíveis" : "Livros disponíveis para troca"} ({books.length})
      </h2>

      {books.length === 0 ? (
        <p className="list-message">Nenhum livro disponível para troca no momento.</p>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard
              key={book.inventario_id}
              book={book}
              isFavorited={wishlist.isFavorited(book.inventario_id)}
              onToggleFavorite={
                isMe ? undefined : () => wishlist.toggle(book.inventario_id, book.titulo)
              }
              footer={
                book.descricao_usuario ? (
                  <span className="book-card-owner">{book.descricao_usuario}</span>
                ) : null
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default UserProfilePage;
