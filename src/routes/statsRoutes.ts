import { Router } from "express";
import { AppDataSource } from "../config/database";
import { requireAuth } from "../middlewares/auth";

const router = Router();

/** Indicadores do painel administrativo. */
router.get("/", requireAuth, async (_req, res, next) => {
  try {
    const [[totals], byCategory, bySituation] = await Promise.all([
      AppDataSource.query(`
        SELECT (SELECT COUNT(*) FROM users)::int AS users,
               (SELECT COUNT(*) FROM products)::int AS products,
               (SELECT COALESCE(AVG(price), 0) FROM products)::float AS "averagePrice"`),
      AppDataSource.query(`
        SELECT c.id, c.name, COUNT(p.id)::int AS total
        FROM product_categories c LEFT JOIN products p ON p."productCategoryId" = c.id
        GROUP BY c.id ORDER BY total DESC, c.name`),
      AppDataSource.query(`
        SELECT s.id, s.name, COUNT(p.id)::int AS total
        FROM product_situations s LEFT JOIN products p ON p."productSituationId" = s.id
        GROUP BY s.id ORDER BY s.id`),
    ]);
    res.json({ ...totals, byCategory, bySituation });
  } catch (error) { next(error); }
});

export default router;
