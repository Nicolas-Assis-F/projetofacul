import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { ProductSituation } from "./ProductSituation";
import { ProductCategory } from "./ProductCategory";

/** Converte DECIMAL do PostgreSQL (string) em number na leitura. */
const decimalTransformer = {
  to: (value?: number | null) => value,
  from: (value?: string | null) => (value === null || value === undefined ? value : Number(value)),
};

@Entity("products")
export class Product {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({ type: "varchar", length: 255, unique: true })
  slug!: string;

  @Column({ type: "text", nullable: true })
  description!: string | null;

  @Column({ type: "decimal", precision: 10, scale: 2, default: 0, transformer: decimalTransformer })
  price!: number;

  /** Caminho do site (/images/...) ou URL http(s) da foto. */
  @Column({ type: "varchar", length: 500, nullable: true })
  imageUrl!: string | null;

  @Column({ type: "int" })
  productSituationId!: number;

  @Column({ type: "int" })
  productCategoryId!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => ProductSituation, (ps) => ps.products, { eager: false })
  @JoinColumn({ name: "productSituationId" })
  productSituation!: ProductSituation;

  @ManyToOne(() => ProductCategory, (pc) => pc.products, { eager: false })
  @JoinColumn({ name: "productCategoryId" })
  productCategory!: ProductCategory;
}
