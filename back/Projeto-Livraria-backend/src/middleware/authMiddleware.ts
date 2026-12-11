import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/jwt";

export interface CustomRequest extends Request {
  user?: { id: number; email: string };
}

export const verifyToken = (token: string) =>
  jwt.verify(token, JWT_SECRET) as { id: number; email: string };

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(" ")[1];

  if (!token) {
    return res
      .status(401)
      .json({ message: "Token de autenticação não fornecido." });
  }

  try {
    (req as CustomRequest).user = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({ message: "Token inválido ou expirado." });
  }
};
