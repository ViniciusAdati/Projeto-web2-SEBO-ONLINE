import { useEffect, useState } from "react";
import { getMyProfile, updateMyProfile } from "../services/userService";
import { useAuth } from "../hooks/useAuth";
import { useToast, errorMessage } from "../contexts/ToastContext";
import "../styles/AuthPage.css";
import "../styles/MyShelfPage.css";
import "../styles/UserProfilePage.css";

const ESTADOS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA",
  "PB", "PR", "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

export function SettingsPage() {
  const { updateUser } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [nome, setNome] = useState("");
  const [cidade, setCidade] = useState("");
  const [estado, setEstado] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getMyProfile()
      .then((p) => {
        setEmail(p.email);
        setNome(p.nome);
        setCidade(p.cidade ?? "");
        setEstado(p.estado ?? "");
      })
      .catch((err) => toast(errorMessage(err, "Não foi possível carregar o perfil."), "error"))
      .finally(() => setLoading(false));
  }, [toast]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!nome.trim()) {
      toast("O nome é obrigatório.", "error");
      return;
    }
    setSaving(true);
    try {
      const updated = await updateMyProfile({ nome, cidade, estado });
      updateUser({ nome: updated.nome, cidade: updated.cidade, estado: updated.estado });
      toast("Perfil atualizado!", "success");
    } catch (err) {
      toast(errorMessage(err, "Não foi possível salvar."), "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="list-wrapper">
      <h2 className="shelf-title">Configurações</h2>
      <p className="page-subtitle">Essas informações aparecem no seu perfil público.</p>

      {loading ? (
        <p className="list-message">Carregando...</p>
      ) : (
        <form className="settings-card" onSubmit={handleSubmit}>
          <p className="settings-email">Conta: {email}</p>

          <div className="form-group">
            <label htmlFor="nome">
              Nome <span>*</span>
            </label>
            <input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} required />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="cidade">Cidade</label>
              <input
                id="cidade"
                value={cidade}
                placeholder="Ex.: Piracicaba"
                onChange={(e) => setCidade(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label htmlFor="estado">Estado</label>
              <select id="estado" value={estado} onChange={(e) => setEstado(e.target.value)}>
                <option value="">--</option>
                {ESTADOS.map((uf) => (
                  <option key={uf} value={uf}>
                    {uf}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" className="auth-button" disabled={saving}>
            {saving ? "Salvando..." : "Salvar alterações"}
          </button>
        </form>
      )}
    </div>
  );
}

export default SettingsPage;
