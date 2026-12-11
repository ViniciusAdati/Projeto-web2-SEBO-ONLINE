// src/pages/LoginPage.tsx

import React, { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
// Importa o CSS que acabamos de criar
import "../styles/AuthPage.css";
import { useAuth } from "../hooks/useAuth"; // Importa o hook

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [formError, setFormError] = useState(""); // Estado para erro
  const [showPassword, setShowPassword] = useState(false);
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || "/";
  const navigate = useNavigate();
  const { login, user } = useAuth(); // Pega a função de login do contexto

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(""); // Limpa erros antigos

    try {
      await login(email, password); // Chama a função de login do AuthContext
      navigate(redirectTo, { replace: true }); // Volta para a página pedida
    } catch (error: any) {
      console.error("Falha no login:", error);
      // Define a mensagem de erro
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        "Email ou senha inválidos.";
      setFormError(errorMessage);
    }
  };

  if (user) return <Navigate to={redirectTo} replace />;

  return (
    <div className="auth-container">
      {/* Coluna da Esquerda (Login) */}
      <div className="auth-column">
        <h2>Entrar no SEBO Online</h2>
        <p>Acesse com o e-mail e a senha da sua conta.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">
              E-mail <span>*</span>
            </label>
            <input
              type="email"
              id="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label htmlFor="senha">
              Senha <span>*</span>
            </label>
            <input
              type={showPassword ? "text" : "password"}
              id="senha"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Mostra a mensagem de erro */}
          {formError && <p className="form-error-message">{formError}</p>}

          <div className="form-checkbox">
            <input
              type="checkbox"
              id="showPass"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
            />
            <label htmlFor="showPass">Mostrar senha</label>
          </div>
          <button type="submit" className="auth-button">
            Entrar
          </button>
          <p className="required-text">* Campos Obrigatórios</p>
        </form>
      </div>

      {/* Coluna da Direita (Novos Clientes) */}
      <div className="auth-column">
        <h2>Ainda não tem conta?</h2>
        <p>
          Crie sua conta para montar sua estante, guardar livros na lista de
          desejos e conversar com outros leitores para combinar trocas.
        </p>
        <Link to="/register" className="auth-button auth-button-secondary">
          Criar Conta
        </Link>
      </div>
    </div>
  );
}

// Adicione a exportação default
export default LoginPage;
