import { Request, Response, NextFunction } from "express";
import { parseListQuery } from "../middlewares/validateParams";
import { ProductService } from "../services/ProductService";

const productService = new ProductService();
const NOT_FOUND = { message: "Produto não encontrado" };

export class ProductController {
  async index(req: Request, res: Response, next: NextFunction): Promise<void> {
    try { res.json(await productService.findAll(parseListQuery(req.query))); }
    catch (err) { next(err); }
  }

  async show(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.findById(Number(req.params.id));
      if (!product) { res.status(404).json(NOT_FOUND); return; }
      res.json(product);
    } catch (err) { next(err); }
  }

  async showBySlug(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.findBySlug(String(req.params.slug).toLowerCase());
      if (!product) { res.status(404).json(NOT_FOUND); return; }
      res.json(product);
    } catch (err) { next(err); }
  }

  async store(req: Request, res: Response, next: NextFunction): Promise<void> {
    try { res.status(201).json(await productService.create(req.body)); }
    catch (err) { next(err); }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const product = await productService.update(Number(req.params.id), req.body);
      if (!product) { res.status(404).json(NOT_FOUND); return; }
      res.json(product);
    } catch (err) { next(err); }
  }

  async destroy(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!(await productService.delete(Number(req.params.id)))) { res.status(404).json(NOT_FOUND); return; }
      res.status(204).send();
    } catch (err) { next(err); }
  }
}
