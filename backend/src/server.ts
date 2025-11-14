import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config(); // Carrega as variáveis do arquivo .env

import authRoutes from "./routes/auth";
import { authMiddleware } from "./middleware/authMiddleware";

const app = express();

// Configurações globais
app.use(cors());
app.use(express.json());

// Rotas de autenticação (registro, login, refresh, me)
app.use("/auth", authRoutes);

// Rota protegida de exemplo — só acessa com token válido
app.get("/protected", authMiddleware, (req, res) => {
  res.json({ message: "Você está autenticado!", user: req.user });
});

// Rota raiz de teste
app.get("/", (req, res) => {
  res.send("API Despesas Online ✅");
});

// Porta padrão
const PORT = process.env.PORT || 4000;

// Inicia o servidor
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
