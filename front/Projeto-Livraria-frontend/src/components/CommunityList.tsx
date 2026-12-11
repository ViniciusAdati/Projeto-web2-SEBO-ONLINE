import React from "react";
import { Link } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import "../styles/CommunityList.css";

interface CommunityUser {
  id: number;
  name: string;
  totalLivros: number;
}

interface CommunityListProps {
  users: CommunityUser[];
}

// Membros da comunidade; cada um leva ao perfil público com a estante.
export const CommunityList: React.FC<CommunityListProps> = ({ users }) => {
  return (
    <div className="top-traders-list">
      <h3>Comunidade</h3>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            <Link to={`/perfil/${user.id}`} className="community-link">
              <FaUserCircle size={35} className="trader-avatar-placeholder" />
              <div className="trader-info">
                <span className="trader-name">{user.name}</span>
                <span className="trader-trades">
                  {user.totalLivros} {Number(user.totalLivros) === 1 ? "livro" : "livros"}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {users.length === 0 && (
        <p className="community-list-empty">Nenhum membro na comunidade ainda.</p>
      )}
    </div>
  );
};
