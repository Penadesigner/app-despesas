// src/routes/auth.ts
import { Router } from "express";
import prisma from "../prisma";
import {
  hashPassword,
  comparePassword,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken
} from "../utils/auth";
import dotenv from "dotenv";
dotenv.config();

const router = Router();

// Register
router.post("/register", async (req, res) => {
  try {
    const { nome, email, senha } = req.body;
    if (!nome || !email || !senha) {
      return res.status(400).json({ message: "nome, email e senha são obrigatórios" });
    }

    const existing = await prisma.usuario.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ message: "Email já cadastrado" });

    const senhaHash = await hashPassword(senha);
    const user = await prisma.usuario.create({
      data: { nome, email, senha: senhaHash }
    });

    // Gerar tokens
    const accessToken = signAccessToken({ userId: user.id });
    const refreshToken = signRefreshToken({ userId: user.id });

    // (Opcional) Você pode salvar o refresh token em tabela para invalidar mais tarde.
    res.status(201).json({
      user: { id: user.id, nome: user.nome, email: user.email },
      accessToken,
      refreshToken
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) return res.status(400).json({ message: "Email e senha são obrigatórios" });

    const user = await prisma.usuario.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ message: "Credenciais inválidas" });

    const match = await comparePassword(senha, user.senha);
    if (!match) return res.status(401).json({ message: "Credenciais inválidas" });

    const accessToken = signAccessToken({ userId: user.id });
    const refreshToken = signRefreshToken({ userId: user.id });

    res.json({
      user: { id: user.id, nome: user.nome, email: user.email },
      accessToken,
      refreshToken
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

// Refresh token
router.post("/refresh", async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ message: "refreshToken é necessário" });

    const payload: any = verifyRefreshToken(refreshToken) as any;
    // opcional: verificar se o refreshToken está ativo na DB
    const user = await prisma.usuario.findUnique({ where: { id: Number(payload.userId) } });
    if (!user) return res.status(401).json({ message: "Token inválido" });

    const accessToken = signAccessToken({ userId: user.id });
    const newRefreshToken = signRefreshToken({ userId: user.id });

    res.json({ accessToken, refreshToken: newRefreshToken });
  } catch (err: any) {
    console.error(err);
    res.status(401).json({ message: "Refresh token inválido ou expirou" });
  }
});

// Me - precisa de middleware de auth (vamos criar depois) - rota pública de teste simples:
router.get("/me", async (req, res) => {
  // exemplo simples para teste: ler header Authorization bearer TOKEN
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Não autorizado" });
    const token = authHeader.split(" ")[1];
    const payload: any = verifyRefreshToken(token) as any; // aqui só para exemplo (preferir verifyAccessToken)
    const user = await prisma.usuario.findUnique({ where: { id: Number(payload.userId) } });
    if (!user) return res.status(404).json({ message: "Usuário não encontrado" });
    res.json({ id: user.id, nome: user.nome, email: user.email });
  } catch (err) {
    console.error(err);
    res.status(401).json({ message: "Token inválido" });
  }
});

export default router;
