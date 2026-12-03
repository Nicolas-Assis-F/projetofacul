import "reflect-metadata";
import dotenv from "dotenv";
dotenv.config();

import { AppDataSource } from "../config/database";
import { Situation } from "../entities/Situation";
import { ProductCategory } from "../entities/ProductCategory";
import { ProductSituation } from "../entities/ProductSituation";
import { User } from "../entities/User";
import { Product } from "../entities/Product";
import { hashPassword } from "../lib/auth";
import { slugify } from "../lib/slug";

/**
 * Seed idempotente: pode ser executado várias vezes sem duplicar dados.
 * 1. Tabelas de domínio (situações e categorias) — sempre.
 * 2. Dados de demonstração (admin + produtos) — quando SEED_DEMO != "false"
 *    e a tabela correspondente estiver vazia.
 */
const SITUATIONS = ["Ativo", "Inativo", "Aguardando confirmação"];
const CATEGORIES = ["Eletrônicos", "Roupas", "Alimentos e Bebidas", "Casa e Jardim", "Esportes"];
const PRODUCT_SITUATIONS = ["Disponível", "Esgotado", "Descontinuado"];

const DEMO_PRODUCTS: Array<[string, string, number, string, string]> = [
  ["Fone Bluetooth Aurora", "Fone sem fio com cancelamento de ruído ativo, 30 horas de bateria e estojo de carregamento USB-C.", 349.9, "Eletrônicos", "Disponível"],
  ["Smartwatch Pulse 2", "Relógio inteligente com GPS, monitor cardíaco, oxímetro e resistência à água até 50 metros.", 899.0, "Eletrônicos", "Disponível"],
  ["Caixa de Som Portátil Boom", "Som 360° com 20 W de potência, à prova d'água (IPX7) e 12 horas de reprodução.", 259.99, "Eletrônicos", "Esgotado"],
  ["Teclado Mecânico Lumen", "Switches táteis, iluminação RGB por tecla e layout ABNT2 compacto 75%.", 429.0, "Eletrônicos", "Disponível"],
  ["Camiseta Algodão Orgânico", "Camiseta básica unissex em algodão orgânico certificado, modelagem regular.", 79.9, "Roupas", "Disponível"],
  ["Jaqueta Corta-Vento Trilha", "Jaqueta leve, impermeável e dobrável, ideal para trilhas e dias de chuva.", 289.0, "Roupas", "Disponível"],
  ["Tênis Casual Couro", "Tênis em couro legítimo com solado de borracha natural e palmilha anatômica.", 399.9, "Roupas", "Descontinuado"],
  ["Café Especial do Cerrado 500g", "Grãos 100% arábica torrados artesanalmente, notas de chocolate e caramelo.", 54.9, "Alimentos e Bebidas", "Disponível"],
  ["Azeite Extra Virgem 500ml", "Azeite português de primeira prensagem a frio, acidez máxima de 0,3%.", 69.9, "Alimentos e Bebidas", "Disponível"],
  ["Mel Silvestre 1kg", "Mel puro de florada silvestre, produzido por apicultores do interior de Goiás.", 48.0, "Alimentos e Bebidas", "Esgotado"],
  ["Kit Vasos Cerâmica", "Conjunto com 3 vasos de cerâmica esmaltada em tons terrosos, com furo de drenagem.", 139.9, "Casa e Jardim", "Disponível"],
  ["Luminária de Mesa Arco", "Luminária articulada em metal com lâmpada LED de temperatura ajustável.", 189.0, "Casa e Jardim", "Disponível"],
  ["Jogo de Cama Percal 200 fios", "Jogo de cama casal em percal 100% algodão com 4 peças.", 219.9, "Casa e Jardim", "Disponível"],
  ["Bola de Futebol Pro", "Bola oficial termossoldada, tamanho 5, para gramado natural e sintético.", 159.9, "Esportes", "Disponível"],
  ["Tapete de Yoga Antiderrapante", "Tapete de 6 mm em TPE ecológico com faixa para transporte.", 119.0, "Esportes", "Disponível"],
  ["Garrafa Térmica Inox 1L", "Mantém bebidas geladas por 24 h e quentes por 12 h. Livre de BPA.", 99.9, "Esportes", "Esgotado"],
];

async function ensureByName<T extends object>(
  entity: new () => T, field: keyof T & string, names: string[],
): Promise<Map<string, number>> {
  const repo = AppDataSource.getRepository(entity);
  const ids = new Map<string, number>();
  for (const name of names) {
    let row = (await repo.findOneBy({ [field]: name } as never)) as (T & { id: number }) | null;
    if (!row) row = (await repo.save(repo.create({ [field]: name } as never))) as unknown as T & { id: number };
    ids.set(name, row.id);
  }
  return ids;
}

async function seed(): Promise<void> {
  await AppDataSource.initialize();
  console.log("Conectado ao banco para o seed...");

  const situations = await ensureByName(Situation, "nameSituation", SITUATIONS);
  const categories = await ensureByName(ProductCategory, "name", CATEGORIES);
  const productSituations = await ensureByName(ProductSituation, "name", PRODUCT_SITUATIONS);
  console.log("Situações e categorias prontas.");

  if (process.env.SEED_DEMO !== "false") {
    const users = AppDataSource.getRepository(User);
    const adminEmail = (process.env.ADMIN_EMAIL || "admin@baiao.com").toLowerCase();
    if (!(await users.existsBy({ email: adminEmail }))) {
      await users.save(users.create({
        name: "Administrador",
        email: adminEmail,
        password: await hashPassword(process.env.ADMIN_PASSWORD || "admin123"),
        situationId: situations.get("Ativo")!,
      }));
      console.log(`Usuário administrador criado: ${adminEmail}`);
    }

    const products = AppDataSource.getRepository(Product);
    if ((await products.count()) === 0) {
      for (const [name, description, price, category, situation] of DEMO_PRODUCTS) {
        const slug = slugify(name);
        await products.save(products.create({
          name, description, price, slug,
          imageUrl: `/images/products/${slug}.jpg`,
          productCategoryId: categories.get(category)!,
          productSituationId: productSituations.get(situation)!,
        }));
      }
      console.log(`${DEMO_PRODUCTS.length} produtos de demonstração criados.`);
    }
  }

  await AppDataSource.destroy();
  console.log("Seed concluído com sucesso!");
}

seed().catch((err) => {
  console.error("Falha no seed:", err);
  process.exit(1);
});
