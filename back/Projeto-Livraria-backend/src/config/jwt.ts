// Chave usada para assinar e validar os tokens JWT.
// Em produção, defina JWT_SECRET no ambiente; o valor padrão serve só para desenvolvimento.
const DEV_SECRET = "dev-secret-troque-em-producao";

if (!process.env.JWT_SECRET) {
  console.warn("[JWT] JWT_SECRET não definido; usando chave de desenvolvimento.");
}

export const JWT_SECRET = process.env.JWT_SECRET || DEV_SECRET;
