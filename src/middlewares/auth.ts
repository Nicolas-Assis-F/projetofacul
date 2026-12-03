import { Request, Response, NextFunction } from "express";
import { verifyToken, TokenPayload } from "../lib/auth";
import { AppDataSource } from "../config/database";
import { User } from "../entities/User";
import { HttpError } from "./validateParams";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: TokenPayload;
    }
  }
}

/** Exige header "Authorization: Bearer <token>" válido de um usuário existente. */
export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const header = req.headers.authorization ?? "";
    const [scheme, token] = header.split(" ");
    if (scheme !== "Bearer" || !token) throw new HttpError(401, "Faça login para continuar");
    let payload: TokenPayload;
    try {
      payload = verifyToken(token);
    } catch {
      throw new HttpError(401, "Sessão inválida ou expirada. Faça login novamente");
    }
    const exists = await AppDataSource.getRepository(User).existsBy({ id: payload.sub });
    if (!exists) throw new HttpError(401, "Usuário da sessão não existe mais");
    req.auth = payload;
    next();
  } catch (error) {
    next(error);
  }
}
