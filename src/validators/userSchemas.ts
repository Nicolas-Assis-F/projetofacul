import { z } from "zod";

const id = z.number().int().positive().max(2147483647);
const name = z.string().trim().min(2, "Nome deve ter ao menos 2 caracteres").max(255);
const email = z.string().trim().toLowerCase().email("E-mail inválido").max(255);
// bcrypt considera apenas os primeiros 72 bytes
const password = z.string().min(6, "Senha deve ter ao menos 6 caracteres").max(72, "Senha deve ter no máximo 72 caracteres");

export const createUserSchema = z.object({ name, email, password, situationId: id }).strict();

export const updateUserSchema = createUserSchema.partial().strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: "Informe ao menos um campo para atualizar" },
);

export const registerSchema = z.object({ name, email, password }).strict();
export const loginSchema = z.object({ email, password: z.string().min(1, "Informe a senha").max(72) }).strict();
export const forgotPasswordSchema = z.object({ email }).strict();
export const resetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{48}$/, "Token de recuperação inválido"),
  password,
}).strict();
