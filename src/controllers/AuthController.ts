import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/AuthService";
import { UserService } from "../services/UserService";

const auth = new AuthService();
const users = new UserService();

const showRecoveryToken = () =>
  (process.env.SHOW_RECOVERY_TOKEN ?? (process.env.NODE_ENV === "production" ? "false" : "true")) === "true";

export class AuthController {
  async login(req: Request, res: Response, next: NextFunction) {
    try { res.json(await auth.login(req.body.email, req.body.password)); }
    catch (err) { next(err); }
  }

  async register(req: Request, res: Response, next: NextFunction) {
    try { res.status(201).json(await auth.register(req.body)); }
    catch (err) { next(err); }
  }

  async me(req: Request, res: Response, next: NextFunction) {
    try { res.json(await users.findById(req.auth!.sub)); }
    catch (err) { next(err); }
  }

  async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const token = await auth.forgotPassword(req.body.email);
      const body: Record<string, string> = {
        message: "Se o e-mail estiver cadastrado, as instruções de recuperação foram geradas.",
      };
      if (token && showRecoveryToken()) {
        body.resetToken = token;
        body.resetUrl = `/redefinir-senha?token=${token}`;
      }
      res.json(body);
    } catch (err) { next(err); }
  }

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      await auth.resetPassword(req.body.token, req.body.password);
      res.json({ message: "Senha redefinida com sucesso. Faça login." });
    } catch (err) { next(err); }
  }
}
