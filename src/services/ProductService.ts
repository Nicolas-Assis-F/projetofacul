import { FindOptionsWhere, FindOptionsOrder, Not } from "typeorm";
import { containsInsensitive } from "../lib/search";
import { AppDataSource } from "../config/database";
import { Product } from "../entities/Product";
import { PaginatedResult } from "./UserService";
import { ListQuery, Sort, HttpError } from "../middlewares/validateParams";
import { slugify } from "../lib/slug";

type ProductInput = Pick<
  Product,
  "name" | "slug" | "description" | "price" | "imageUrl" | "productSituationId" | "productCategoryId"
>;

const ORDER: Record<Sort, FindOptionsOrder<Product>> = {
  recent: { createdAt: "DESC", id: "DESC" },
  name: { name: "ASC", id: "ASC" },
  price_asc: { price: "ASC", id: "ASC" },
  price_desc: { price: "DESC", id: "ASC" },
};

const RELATIONS = ["productSituation", "productCategory"];

export class ProductService {
  private get repo() {
    return AppDataSource.getRepository(Product);
  }

  /**
   * Lista paginada de produtos, com busca (nome ou descrição),
   * filtros por categoria/situação e ordenação.
   */
  async findAll(query: ListQuery): Promise<PaginatedResult<Product>> {
    const { page, limit, search, categoryId, situationId, sort = "recent" } = query;
    const base: FindOptionsWhere<Product> = {};
    if (categoryId) base.productCategoryId = categoryId;
    if (situationId) base.productSituationId = situationId;
    const where = search
      ? [{ ...base, name: containsInsensitive(search) }, { ...base, description: containsInsensitive(search) }]
      : base;

    const [data, total] = await this.repo.findAndCount({
      relations: RELATIONS,
      where,
      skip: (page - 1) * limit,
      take: limit,
      order: ORDER[sort],
    });

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  findById(id: number): Promise<Product | null> {
    return this.repo.findOne({ where: { id }, relations: RELATIONS });
  }

  findBySlug(slug: string): Promise<Product | null> {
    return this.repo.findOne({ where: { slug }, relations: RELATIONS });
  }

  /** Garante slug único: "cafe", "cafe-2", "cafe-3"... */
  private async uniqueSlug(base: string, ignoreId?: number): Promise<string> {
    let candidate = base;
    for (let n = 2; ; n++) {
      const where: FindOptionsWhere<Product> = { slug: candidate };
      if (ignoreId) where.id = Not(ignoreId);
      if (!(await this.repo.existsBy(where))) return candidate;
      candidate = `${base}-${n}`;
    }
  }

  private async assertSlugFree(slug: string, ignoreId?: number): Promise<void> {
    const where: FindOptionsWhere<Product> = { slug };
    if (ignoreId) where.id = Not(ignoreId);
    if (await this.repo.existsBy(where)) throw new HttpError(409, "Este slug já está em uso por outro produto");
  }

  async create(data: Omit<ProductInput, "slug"> & { slug?: string }): Promise<Product> {
    let slug: string;
    if (data.slug) {
      await this.assertSlugFree(data.slug);
      slug = data.slug;
    } else {
      slug = await this.uniqueSlug(slugify(data.name));
    }
    const saved = await this.repo.save(this.repo.create({ ...data, slug }));
    return (await this.findById(saved.id))!;
  }

  /** O slug só muda se for enviado explicitamente (URLs permanecem estáveis). */
  async update(id: number, data: Partial<ProductInput>): Promise<Product | null> {
    const product = await this.repo.findOneBy({ id });
    if (!product) return null;
    if (data.slug && data.slug !== product.slug) await this.assertSlugFree(data.slug, id);
    this.repo.merge(product, data);
    await this.repo.save(product);
    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    const result = await this.repo.delete(id);
    return (result.affected ?? 0) > 0;
  }
}
