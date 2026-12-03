import { MigrationInterface, QueryRunner } from "typeorm";

/** Slugs dos produtos de demonstração que têm foto em web/public/images/products. */
const DEMO_SLUGS = [
  "fone-bluetooth-aurora", "smartwatch-pulse-2", "caixa-de-som-portatil-boom", "teclado-mecanico-lumen",
  "camiseta-algodao-organico", "jaqueta-corta-vento-trilha", "tenis-casual-couro", "cafe-especial-do-cerrado-500g",
  "azeite-extra-virgem-500ml", "mel-silvestre-1kg", "kit-vasos-ceramica", "luminaria-de-mesa-arco",
  "jogo-de-cama-percal-200-fios", "bola-de-futebol-pro", "tapete-de-yoga-antiderrapante", "garrafa-termica-inox-1l",
];

/** Foto opcional do produto: caminho servido pelo site ou URL http(s). */
export class AddProductImage1764800000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "products" ADD COLUMN "imageUrl" varchar(500)`);
    // Bancos que já tinham os produtos de demonstração recebem as fotos uma única vez.
    await queryRunner.query(
      `UPDATE "products" SET "imageUrl" = '/images/products/' || "slug" || '.jpg' WHERE "slug" = ANY($1)`,
      [DEMO_SLUGS],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "products" DROP COLUMN "imageUrl"`);
  }
}
