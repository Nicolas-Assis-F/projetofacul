import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const DEV_SECRET = "baiao-dev-secret-troque-em-producao";
const TOKEN_TTL = "8h";
const RECOVERY_TTL_MS = 30 * 60 * 1000; // 30 minutos

export function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEV_SECRET !== "true") {
    throw new Error("JWT_SECRET (mínimo 16 caracteres) é obrigatório em produção");
  }
  return DEV_SECRET;
}

export const hashPassword = (password: string) => bcrypt.hash(password, 10);

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  // Hashes inválidos (ex.: "!" de usuários migrados) nunca conferem.
  if (!hash.startsWith("$2")) return false;
  return bcrypt.compare(password, hash);
}

export interface TokenPayload {
  sub: number;
  name: string;
  email: string;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, jwtSecret(), { expiresIn: TOKEN_TTL });
}

export function verifyToken(token: string): TokenPayload {
  const decoded = jwt.verify(token, jwtSecret());
  if (typeof decoded !== "object" || typeof decoded.sub !== "number") {
    throw new Error("Token inválido");
  }
  return decoded as unknown as TokenPayload;
}

const sha256 = (value: string) => crypto.createHash("sha256").update(value).digest("hex");

/** Gera o token de recuperação e o valor a salvar em users.recoverPassword. */
export function createRecoveryToken(): { token: string; stored: string } {
  const token = crypto.randomBytes(24).toString("hex");
  return { token, stored: `${sha256(token)}:${Date.now() + RECOVERY_TTL_MS}` };
}

export function recoveryLookupPrefix(token: string): string {
  return `${sha256(token)}:`;
}

export function recoveryIsValid(stored: string | null): boolean {
  if (!stored) return false;
  const expires = Number(stored.split(":")[1]);
  return Number.isFinite(expires) && expires > Date.now();
}
