// Popula o banco com usuários, livros, desejos e uma conversa de exemplo.
// Uso: npm run seed (dev) ou, no Docker: docker compose exec backend node dist/seed.js
// Todos os usuários de demonstração usam a senha "demo1234".
import dotenv from "dotenv";
dotenv.config();

import bcrypt from "bcryptjs";
import { pool } from "./config/database";

const DEMO_PASSWORD = "demo1234";
const cover = (id: number) => `https://covers.openlibrary.org/b/id/${id}-M.jpg`;

const users = [
  { nome: "Ana Souza", email: "ana@sebo.demo", cidade: "Piracicaba", estado: "SP" },
  { nome: "Bruno Lima", email: "bruno@sebo.demo", cidade: "Campinas", estado: "SP" },
  { nome: "Carla Mendes", email: "carla@sebo.demo", cidade: "Americana", estado: "SP" },
];

// [dono (índice em users), id Open Library, título, autor, capa, estado, valor, descrição]
const books: [number, string, string, string, number, string, number, string][] = [
  [0, "OL1003040W", "Dom Casmurro", "Machado de Assis", 647501, "Seminovo", 25, "Edição de bolso, sem marcas."],
  [0, "OL1002120W", "A Hora da Estrela", "Clarice Lispector", 650866, "Usado", 18, "Algumas páginas grifadas a lápis."],
  [0, "OL893414W", "Duna", "Frank Herbert", 11481354, "Novo", 60, "Ainda lacrado."],
  [0, "OL17618370W", "Clean Code", "Robert C. Martin", 8065615, "Seminovo", 80, "Em inglês."],
  [1, "OL35792570W", "O Pequeno Príncipe", "Antoine de Saint-Exupéry", 15231561, "Novo", 30, ""],
  [1, "OL1168083W", "1984", "George Orwell", 9267242, "Usado", 22, "Capa um pouco gasta."],
  [1, "OL27482W", "O Hobbit", "J.R.R. Tolkien", 14627509, "Seminovo", 40, "Capa dura."],
  [1, "OL796465W", "O Alquimista", "Paulo Coelho", 7414780, "Desgastado", 10, "Lombada descolando."],
  [2, "OL17075811W", "Sapiens", "Yuval Noah Harari", 8634250, "Seminovo", 45, ""],
  [2, "OL1248157W", "Capitães da Areia", "Jorge Amado", 4178919, "Usado", 20, "Edição escolar."],
  [2, "OL76837W", "O Código Da Vinci", "Dan Brown", 9255229, "Seminovo", 28, ""],
];

async function main() {
  const [existing]: any = await pool.execute(
    "SELECT COUNT(*) AS n FROM usuarios WHERE email LIKE '%@sebo.demo'"
  );
  if (existing[0].n > 0) {
    console.log("Dados de demonstração já existem; nada a fazer.");
    return;
  }

  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const userIds: number[] = [];
  for (const u of users) {
    const [r]: any = await pool.execute(
      "INSERT INTO usuarios (nome, email, senha_hash, cidade, estado) VALUES (?, ?, ?, ?, ?)",
      [u.nome, u.email, hash, u.cidade, u.estado]
    );
    userIds.push(r.insertId);
  }

  // Datas de cadastro espaçadas (a mais antiga primeiro), alternando os donos,
  // para a página inicial mostrar livros de várias pessoas.
  const order = books
    .map((b, i) => ({ b, i, rank: books.slice(0, i).filter((x) => x[0] === b[0]).length }))
    .sort((x, y) => y.rank - x.rank || x.b[0] - y.b[0]);
  const inventoryIds: number[] = [];
  for (const [step, { b, i }] of order.entries()) {
    const [owner, olId, titulo, autor, coverId, estado, valor, descricao] = b;
    const hoursAgo = order.length - step;
    const [l]: any = await pool.execute(
      "INSERT INTO livros (google_book_id, titulo, autor, url_capa) VALUES (?, ?, ?, ?)",
      [olId, titulo, autor, cover(coverId)]
    );
    const [inv]: any = await pool.execute(
      `INSERT INTO inventario (usuario_id, livro_id, estado_conservacao, valor_troca, descricao_usuario, data_adicao)
       VALUES (?, ?, ?, ?, ?, NOW() - INTERVAL ? HOUR)`,
      [userIds[owner], l.insertId, estado, valor, descricao, hoursAgo]
    );
    inventoryIds[i] = inv.insertId;
  }

  // Ana deseja livros do Bruno e da Carla
  for (const i of [4, 6, 8]) {
    await pool.execute(
      "INSERT INTO lista_desejos (usuario_id, inventario_id) VALUES (?, ?)",
      [userIds[0], inventoryIds[i]]
    );
  }

  // Conversa entre Ana e Bruno
  const [neg]: any = await pool.execute(
    "INSERT INTO negociacoes (status) VALUES ('Pendente')"
  );
  for (const id of [userIds[0], userIds[1]]) {
    await pool.execute(
      "INSERT INTO negociacao_participantes (negociacao_id, usuario_id) VALUES (?, ?)",
      [neg.insertId, id]
    );
  }
  const messages: [number, string][] = [
    [1, "Oi, Ana! Vi que você tem o Duna. Ainda está disponível?"],
    [0, "Oi, Bruno! Está sim, lacrado. Tenho interesse no seu O Hobbit."],
    [1, "Fechado! Troco o Hobbit pelo Duna. Podemos nos encontrar em Campinas?"],
    [0, "Pode ser no sábado à tarde, perto da estação."],
  ];
  for (const [step, [who, text]] of messages.entries()) {
    await pool.execute(
      "INSERT INTO mensagens (negociacao_id, remetente_id, conteudo, timestamp) VALUES (?, ?, ?, NOW() - INTERVAL ? MINUTE)",
      [neg.insertId, userIds[who], text, (messages.length - step) * 7]
    );
  }

  console.log(
    `Pronto: ${users.length} usuários, ${books.length} livros, 1 conversa. Senha de todos: ${DEMO_PASSWORD}`
  );
}

main()
  .catch((err) => {
    console.error("Falha ao popular o banco:", err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
