import { FindOptionsWhere } from "typeorm";
import { containsInsensitive } from "../lib/search";
import { AppDataSource } from "../config/database";
import { User } from "../entities/User";
import { hashPassword } from "../lib/auth";
import { ListQuery } from "../middlewares/validateParams";

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

type UserInput = Pick<User, "name" | "email" | "password" | "situationId">;

export class UserService {
  private get repo() {
    return AppDataSource.getRepository(User);
  }

  /**
   * Lista paginada de usuários.
   * skip = (page - 1) * limit  →  paginação por deslocamento
   * take = limit               →  registros por página
   */
  async findAll({ page, limit, search, situationId }: ListQuery): Promise<PaginatedResult<User>> {
    const base: FindOptionsWhere<User> = situationId ? { situationId } : {};
    const where = search
      ? [{ ...base, name: containsInsensitive(search) }, { ...base, email: containsInsensitive(search) }]
      : base;

    const [data, total] = await this.repo.findAndCount({
      relations: ["situation"],
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: { id: "ASC" },
    });

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findById(id: number): Promise<User | null> {
    return this.repo.findOne({ where: { id }, relations: ["situation"] });
  }

  async create(data: UserInput): Promise<User> {
    const user = this.repo.create({ ...data, password: await hashPassword(data.password) });
    const saved = await this.repo.save(user);
    return (await this.findById(saved.id))!;
  }

  async update(id: number, data: Partial<UserInput>): Promise<User | null> {
    const user = await this.repo.findOneBy({ id });
    if (!user) return null;
    const changes = { ...data };
    if (changes.password) changes.password = await hashPassword(changes.password);
    this.repo.merge(user, changes);
    await this.repo.save(user);
    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.repo.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
