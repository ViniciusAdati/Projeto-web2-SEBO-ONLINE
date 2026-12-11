import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BsShuffle, BsBookmarkHeart, BsChatDots } from "react-icons/bs";
import { GiOpenBook } from "react-icons/gi";
import SummaryCard from "./SummaryCard";
import { getMyStats } from "../services/userService";
import type { IMyStats } from "../services/userService";
import "../styles/SummaryCards.css";

// Números do usuário logado, calculados pela API.
const SummaryCards = () => {
  const [stats, setStats] = useState<IMyStats | null>(null);

  useEffect(() => {
    getMyStats()
      .then(setStats)
      .catch(() => setStats(null));
  }, []);

  const value = (key: keyof IMyStats) => (stats ? stats[key] : "–");

  return (
    <div className="summary-cards-container">
      <Link to="/" className="summary-card-link">
        <SummaryCard title="Livros disponíveis para troca" value={value("disponiveis")} Icon={BsShuffle} />
      </Link>
      <Link to="/minha-estante" className="summary-card-link">
        <SummaryCard title="Minha estante" value={value("minhaEstante")} Icon={GiOpenBook} />
      </Link>
      <Link to="/lista-de-desejos" className="summary-card-link">
        <SummaryCard title="Lista de desejos" value={value("listaDesejos")} Icon={BsBookmarkHeart} />
      </Link>
      <div className="summary-card-link">
        <SummaryCard title="Conversas" value={value("conversas")} Icon={BsChatDots} />
      </div>
    </div>
  );
};

export default SummaryCards;
