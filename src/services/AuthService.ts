import { Like } from "typeorm";
import { AppDataSource } from "../config/database";
import { User } from "../entities/User";
import { Situation } from "../entities/Situation";
import { HttpError } from "../middlewares/validateParams";
import {
  createRecoveryToken,
  hashPassword,
  recoveryIsValid,
  recoveryLookupPrefix,
  signToken,
  verifyPassword,
} from "../lib/auth";
import { UserService } from "./UserService";

const BLOCKED_SITUATIONS = ["inativo", "inactive"];

export class AuthService {
  private users = new UserService();

  private get repo() {
    return AppDataSource.getRepository(User);
  }

  private session(user: User) {
    return { token: signToken({ sub: user.id, name: user.name, email: user.email }), user };
  }

  async login(email: string, password: string) {
    const record = await this.repo.findOne({
      where: { email },
      select: { id: true, password: true },
    });
    // Mesma mensagem para e-mail inexistente e senha errada (não revela cadastros).
    if (!record || !(await verifyPassword(password, record.password))) {
      throw new HttpError(401, "E-mail ou senha incorretos");
    }
    const user = (await this.users.findById(record.id))!;
    if (BLOCKED_SITUATIONS.includes(user.situation?.nameSituation.toLowerCase())) {
      throw new HttpError(403, "Usuário inativo. Fale com um administrador");
    }
    return this.session(user);
  }

  /** Cadastro público: o novo usuário entra na situação "Ativo". */
  async register(data: { name: string; email: string; password: string }) {
    const situation = await AppDataSource.getRepository(Situation).findOne({
      where: [{ nameSituation: "Ativo" }, { nameSituation: "Active" }],
      order: { id: "ASC" },
    });
    if (!situation) throw new HttpError(500, "Situações não cadastradas. Execute o seed");
    const user = await this.users.create({ ...data, situationId: situation.id });
    return this.session(user);
  }

  /**
   * Gera token de recuperação (válido por 30 min) e salva seu hash em
   * users.recoverPassword. Sem servidor de e-mail, o token é devolvido na
   * resposta quando SHOW_RECOVERY_TOKEN=true (modo demonstração).
   */
  async forgotPassword(email: string): Promise<string | null> {
    const user = await this.repo.findOneBy({ email });
    if (!user) return null;
    const { token, stored } = createRecoveryToken();
    await this.repo.update(user.id, { recoverPassword: stored });
    return token;
  }

  async resetPassword(token: string, password: string): Promise<void> {
    const user = await this.repo.findOne({
      where: { recoverPassword: Like(`${recoveryLookupPrefix(token)}%`) },
      select: { id: true, recoverPassword: true },
    });
    if (!user || !recoveryIsValid(user.recoverPassword)) {
      throw new HttpError(400, "Link de recuperação inválido ou expirado");
    }
    await this.repo.update(user.id, {
      password: await hashPassword(password),
      recoverPassword: null,
    });
  }
}
