import { useState, useEffect } from "react";
import SummaryCards from "../components/SummaryCards";
import { CommunityList } from "../components/CommunityList";
import { RecentBooksList } from "../components/RecentBooksList";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";
import "../styles/HomePage.css";

interface CommunityUser {
  id: number;
  name: string;
  totalLivros: number;
}

export function HomePage() {
  const { user } = useAuth();
  const [communityUsers, setCommunityUsers] = useState<CommunityUser[]>([]);
  const [loadingCommunity, setLoadingCommunity] = useState(true);
  const [errorCommunity, setErrorCommunity] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<CommunityUser[]>("/users/community")
      .then((response) => setCommunityUsers(response.data.filter((u) => u.id !== user?.id)))
      .catch(() => setErrorCommunity("Não foi possível carregar a comunidade."))
      .finally(() => setLoadingCommunity(false));
  }, []);

  return (
    <div className="homepage-layout">
      <main className="dashboard-content">
        <h1 className="dashboard-title">Olá, {user?.nome?.split(" ")[0]}!</h1>
        <p className="dashboard-subtitle">
          Encontre livros para trocar com outros leitores da comunidade.
        </p>

        <SummaryCards />

        <div className="dashboard-grid">
          <section className="main-column">
            <RecentBooksList />
          </section>
          <aside className="sidebar-column">
            {loadingCommunity && <p>Carregando comunidade...</p>}
            {errorCommunity && <p className="form-error-message">{errorCommunity}</p>}
            {!loadingCommunity && !errorCommunity && (
              <CommunityList users={communityUsers} />
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}

export default HomePage;
