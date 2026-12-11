import { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FaBell, FaCommentDots, FaChevronDown, FaBookOpen } from "react-icons/fa";
import { useAuth } from "../hooks/useAuth";
import { NotificationPopup } from "./NotificationPopup";
import "../styles/Navbar.css";

interface NavbarProps {
  onChatIconClick: () => void;
}

// Fecha um menu quando se clica fora dele.
function useOutsideClick(ref: React.RefObject<HTMLElement | null>, onOutside: () => void) {
  useEffect(() => {
    const handle = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onOutside();
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [ref, onOutside]);
}

const initials = (nome?: string) =>
  (nome || "?")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

export function Navbar({ onChatIconClick }: NavbarProps) {
  const navigate = useNavigate();
  const { user, logout, unreadCount, notifications, markAsRead } = useAuth();
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const [isNotificationOpen, setNotificationOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  useOutsideClick(dropdownRef, () => setDropdownOpen(false));
  useOutsideClick(notificationRef, () => setNotificationOpen(false));

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navLinks = [
    { to: "/", label: "Início", end: true },
    { to: "/livros/adicionar", label: "Adicionar Livro" },
    { to: "/minha-estante", label: "Minha Estante" },
    { to: "/lista-de-desejos", label: "Lista de Desejos" },
  ];

  return (
    <nav className="navbar-container">
      <div className="navbar-logo">
        <Link to="/">
          <FaBookOpen /> SEBO <span>Online</span>
        </Link>
      </div>

      <div className="navbar-links-main">
        {navLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) => `nav-link-item ${isActive ? "active" : ""}`}
          >
            {link.label}
          </NavLink>
        ))}
      </div>

      <div className="navbar-user-actions">
        <div className="action-icons">
          <div className="notification-bell-wrapper" ref={notificationRef}>
            <button
              type="button"
              className="icon-button"
              title="Notificações"
              onClick={() => setNotificationOpen((open) => !open)}
            >
              <FaBell className="action-icon" size={20} />
              {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
            </button>
            {isNotificationOpen && (
              <NotificationPopup
                notifications={notifications}
                onClose={() => setNotificationOpen(false)}
                onMarkAsRead={markAsRead}
              />
            )}
          </div>
          <button type="button" className="icon-button" title="Conversas" onClick={onChatIconClick}>
            <FaCommentDots className="action-icon" size={20} />
          </button>
        </div>

        <div className="user-menu" ref={dropdownRef}>
          <div className="user-profile" onClick={() => setDropdownOpen((open) => !open)}>
            <span className="user-avatar-initials">{initials(user?.nome)}</span>
            <span className="user-name-label">{user?.nome}</span>
            <FaChevronDown className={`arrow-icon ${isDropdownOpen ? "open" : ""}`} />
          </div>
          {isDropdownOpen && (
            <ul className="dropdown-menu" onClick={() => setDropdownOpen(false)}>
              <li>
                <Link to={`/perfil/${user?.id}`}>Meu perfil público</Link>
              </li>
              <li>
                <Link to="/configuracoes">Configurações</Link>
              </li>
              <li className="separator"></li>
              <li>
                <button onClick={handleLogout} className="logout-button">
                  Sair da conta
                </button>
              </li>
            </ul>
          )}
        </div>
      </div>
    </nav>
  );
}
