import { Routes, Route, Navigate } from "react-router-dom";
import { MainLayout } from "./components/MainLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import AddBookPage from "./pages/AddBookPage";
import { ConfirmBookDetailsPage } from "./pages/ConfirmBookDetailsPage";
import { MyShelfPage } from "./pages/MyShelfPage";
import { UserProfilePage } from "./pages/UserProfilePage";
import { ChatPage } from "./pages/ChatPage";
import { WishlistPage } from "./pages/WishlistPage";
import { SettingsPage } from "./pages/SettingsPage";

function App() {
  return (
    <Routes>
      {/* Telas de acesso, sem a barra de navegação */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Telas com a barra de navegação; todas exigem login */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="livros/adicionar" element={<AddBookPage />} />
          <Route path="livros/confirmar-detalhes" element={<ConfirmBookDetailsPage />} />
          <Route path="minha-estante" element={<MyShelfPage />} />
          <Route path="lista-de-desejos" element={<WishlistPage />} />
          <Route path="perfil/:id" element={<UserProfilePage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
          <Route path="chat/:negociacaoId" element={<ChatPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
