import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Situation } from "./Situation";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: "varchar", length: 255 })
  name!: string;

  @Column({ type: "varchar", length: 255, unique: true })
  email!: string;

  /** Hash bcrypt da senha. Nunca é retornado pela API (select: false). */
  @Column({ type: "varchar", length: 255, select: false })
  password!: string;

  /** Hash SHA-256 do token de recuperação + validade. Nunca é retornado. */
  @Column({ type: "varchar", length: 255, nullable: true, select: false })
  recoverPassword!: string | null;

  @Column({ type: "int" })
  situationId!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @ManyToOne(() => Situation, (situation) => situation.users, { eager: false })
  @JoinColumn({ name: "situationId" })
  situation!: Situation;
}
