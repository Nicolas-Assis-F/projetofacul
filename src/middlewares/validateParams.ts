import { Request, Response, NextFunction } from "express";

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

function positiveInteger(value: unknown, max: number, label = "Valor"): number {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
    throw new HttpError(400, `${label} deve ser um número inteiro positivo`);
  }
  const number = Number(value);
  if (!Number.isSafeInteger(number) || number > max) {
    throw new HttpError(400, `${label} deve ser no máximo ${max}`);
  }
  return number;
}

const MAX_ID = 2147483647;

export function validateId(req: Request, _res: Response, next: NextFunction): void {
  try { positiveInteger(req.params.id, MAX_ID, "ID"); next(); }
  catch (error) { next(error); }
}

function optionalId(value: unknown, label: string): number | undefined {
  return value === undefined ? undefined : positiveInteger(value, MAX_ID, label);
}

export function parsePagination(query: Request["query"]): { page: number; limit: number } {
  const page = query.page === undefined ? 1 : positiveInteger(query.page, 21474836, "page");
  const limit = query.limit === undefined ? 10 : positiveInteger(query.limit, 100, "limit");
  return { page, limit };
}

export const SORTS = ["recent", "name", "price_asc", "price_desc"] as const;
export type Sort = (typeof SORTS)[number];

export interface ListQuery {
  page: number;
  limit: number;
  search?: string;
  categoryId?: number;
  situationId?: number;
  sort?: Sort;
}

export function parseListQuery(query: Request["query"]): ListQuery {
  const result: ListQuery = parsePagination(query);
  if (query.search !== undefined) {
    if (typeof query.search !== "string") {
      throw new HttpError(400, "search deve ser um único texto");
    }
    const search = query.search.trim();
    if (search.length === 0 || search.length > 150) {
      throw new HttpError(400, "search deve ter entre 1 e 150 caracteres");
    }
    result.search = search;
  }
  result.categoryId = optionalId(query.categoryId, "categoryId");
  result.situationId = optionalId(query.situationId, "situationId");
  if (query.sort !== undefined) {
    if (typeof query.sort !== "string" || !SORTS.includes(query.sort as Sort)) {
      throw new HttpError(400, `sort deve ser um de: ${SORTS.join(", ")}`);
    }
    result.sort = query.sort as Sort;
  }
  return result;
}
