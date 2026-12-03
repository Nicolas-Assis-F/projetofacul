import { Request, Response, NextFunction } from "express";
import { ZodSchema } from "zod";

/** Valida req.body com Zod; em caso de erro responde 422 com os campos. */
export function validate(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(422).json({
        message: "Dados inválidos",
        errors: result.error.errors.map((e) => ({
          field: e.path.join("."),
          message: e.code === "unrecognized_keys" ? `Campo(s) não permitido(s): ${e.keys.join(", ")}` : e.message,
        })),
      });
      return;
    }
    req.body = result.data;
    next();
  };
}
