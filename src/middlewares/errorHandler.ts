import { Request, Response, NextFunction } from "express";
import { QueryFailedError } from "typeorm";
import { HttpError } from "./validateParams";

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  const bodyError = err as Error & { type?: string };
  if (bodyError.type === "entity.parse.failed") {
    res.status(400).json({ message: "JSON inválido no corpo da requisição" });
    return;
  }
  if (bodyError.type === "entity.too.large") {
    res.status(413).json({ message: "Corpo da requisição muito grande" });
    return;
  }
  if (err instanceof QueryFailedError) {
    const driver = err.driverError as { code?: string; detail?: string };
    if (driver.code === "23505") {
      const message = driver.detail?.includes("(slug)")
        ? "Este slug já está em uso por outro produto"
        : "E-mail já cadastrado";
      res.status(409).json({ message });
      return;
    }
    if (driver.code === "23503") {
      const message = driver.detail?.includes("is still referenced")
        ? "Registro em uso por outros cadastros"
        : "Situação ou categoria informada não existe";
      res.status(driver.detail?.includes("is still referenced") ? 409 : 422).json({ message });
      return;
    }
  }
  console.error(err);
  res.status(500).json({ message: "Erro interno do servidor" });
}
