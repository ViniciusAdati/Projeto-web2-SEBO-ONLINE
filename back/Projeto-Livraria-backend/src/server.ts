import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import http from "http";
import { Server, Socket } from "socket.io";
import mainRouter from "./routes";
import { verifyToken } from "./middleware/authMiddleware";
import {
  saveMessage,
  getOtherParticipantId,
  isParticipant,
} from "./services/chatService";

const app = express();
const PORT = process.env.PORT || 3000;

// Em Docker o front e a API ficam na mesma origem (proxy do Nginx);
// estas origens servem para o modo de desenvolvimento com Vite.
const allowedOrigins = (
  process.env.CORS_ORIGINS || "http://localhost:5173,http://localhost:8080"
).split(",");

app.use(
  cors({
    // Origem fora da lista não recebe cabeçalhos CORS (o navegador bloqueia),
    // mas a requisição não vira erro 500: no Docker o front e a API são a mesma origem.
    origin(origin, callback) {
      callback(null, !origin || allowedOrigins.includes(origin));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  })
);
app.use(express.json());
app.use("/api", mainRouter);

app.get("/", (_req, res) => {
  res.send("API do SEBO Online (troca de livros) está funcionando!");
});

const httpServer = http.createServer(app);

// userId -> socket.id, para avisar quem recebeu uma mensagem
const userSockets: Record<string, string> = {};

const io = new Server(httpServer, {
  path: "/api/socket.io",
  cors: { origin: allowedOrigins, methods: ["GET", "POST"] },
});

// Autentica o socket com o mesmo JWT da API: o usuário vem do token, não do navegador.
io.use((socket, next) => {
  const token = socket.handshake.auth?.token as string | undefined;
  if (!token) return next(new Error("Token não fornecido."));
  try {
    socket.data.userId = verifyToken(token).id;
    next();
  } catch {
    next(new Error("Token inválido."));
  }
});

io.on("connection", (socket: Socket) => {
  const userId: number = socket.data.userId;
  userSockets[userId] = socket.id;

  socket.on("join_room", async (negociacaoId: string | number) => {
    const id = Number(negociacaoId);
    if (id && (await isParticipant(id, userId))) {
      socket.join(String(id));
    }
  });

  socket.on("send_message", async (data) => {
    try {
      const negociacaoId = Number(data?.negociacaoId);
      const conteudo = String(data?.conteudo ?? "").trim();
      if (!negociacaoId || !conteudo) return;
      if (!(await isParticipant(negociacaoId, userId))) return;

      const messageId = await saveMessage(negociacaoId, userId, conteudo);
      const message = {
        id: messageId,
        negociacaoId,
        remetente_id: userId,
        remetente_nome: data.remetente_nome,
        conteudo,
        timestamp: new Date().toISOString(),
      };

      // Quem enviou já mostrou a mensagem na tela; os outros da sala recebem aqui.
      socket.to(String(negociacaoId)).emit("receive_message", message);

      const destinatarioId = await getOtherParticipantId(negociacaoId, userId);
      const destinatarioSocketId =
        destinatarioId != null ? userSockets[destinatarioId] : undefined;
      if (destinatarioSocketId) {
        io.to(destinatarioSocketId).emit("new_message_notification", {
          messageId,
          negociacaoId,
          remetente_nome: data.remetente_nome,
          timestamp: message.timestamp,
        });
      }
    } catch (error) {
      console.error("Erro no socket 'send_message':", error);
    }
  });

  socket.on("disconnect", () => {
    if (userSockets[userId] === socket.id) {
      delete userSockets[userId];
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`🚀 Servidor (Express + Socket.io) rodando na porta ${PORT}`);
});
