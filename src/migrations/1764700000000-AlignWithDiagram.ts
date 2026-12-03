import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Alinha o banco ao diagrama atualizado da disciplina:
 *  - products: slug (único), description (texto longo) e price (decimal 2 casas)
 *  - users: password e recoverPassword
 *  - nomes/e-mails em VARCHAR(255)
 *
 * Registros já existentes são preservados: produtos recebem slug derivado do
 * nome + id e preço 0; usuários antigos recebem uma senha inválida ("!") e
 * precisam usar "Esqueci minha senha" para definir uma nova.
 */
export class AlignWithDiagram1764700000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    for (const [table, column] of [
      ["situations", "nameSituation"],
      ["product_categories", "name"],
      ["product_situations", "name"],
      ["users", "name"],
      ["users", "email"],
      ["products", "name"],
    ]) {
      await queryRunner.query(`ALTER TABLE "${table}" ALTER COLUMN "${column}" TYPE varchar(255)`);
    }

    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN "password" varchar(255)`);
    await queryRunner.query(`UPDATE "users" SET "password" = '!' WHERE "password" IS NULL`);
    await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" SET NOT NULL`);
    await queryRunner.query(`ALTER TABLE "users" ADD COLUMN "recoverPassword" varchar(255)`);

    await queryRunner.query(`ALTER TABLE "products" ADD COLUMN "slug" varchar(255)`);
    await queryRunner.query(`
      UPDATE "products"
      SET "slug" = trim(both '-' from regexp_replace(
        translate(lower("name"), 'áàâãäéèêëíìîïóòôõöúùûüçñ', 'aaaaaeeeeiiiiooooouuuucn'),
        '[^a-z0-9]+', '-', 'g')) || '-' || "id"
      WHERE "slug" IS NULL`);
    await queryRunner.query(`ALTER TABLE "products" ALTER COLUMN "slug" SET NOT NULL`);
    await queryRunner.query(`ALTER TABLE "products" ADD CONSTRAINT "UQ_products_slug" UNIQUE ("slug")`);
    await queryRunner.query(`ALTER TABLE "products" ADD COLUMN "description" text`);
    await queryRunner.query(`ALTER TABLE "products" ADD COLUMN "price" numeric(10,2) NOT NULL DEFAULT 0`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "price"`);
    await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "description"`);
    await queryRunner.query(`ALTER TABLE "products" DROP CONSTRAINT "UQ_products_slug"`);
    await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "slug"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "recoverPassword"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "password"`);
  }
}
