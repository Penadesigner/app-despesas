// src/middleware/authMiddleware.ts
import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/auth";
import prisma from "../prisma";

declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export async function authMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: "Token ausente" });

    const token = authHeader.split(" ")[1];
    const payload: any = verifyAccessToken(token) as any;
    if (!payload?.userId) return res.status(401).json({ message: "Token inválido" });

    const user = await prisma.usuario.findUnique({ where: { id: Number(payload.userId) } });
    if (!user) return res.status(401).json({ message: "Usuário não existe" });

    req.user = { id: user.id, nome: user.nome, email: user.email };
    next();
  } catch (err) {
    console.error(err);
    return res.status(401).json({ message: "Token inválido ou expirado" });
  }
}
