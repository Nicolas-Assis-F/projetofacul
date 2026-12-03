import { Request, Response, NextFunction } from "express";
import { parseListQuery } from "../middlewares/validateParams";
import { UserService } from "../services/UserService";

const userService = new UserService();
const NOT_FOUND = { message: "Usuário não encontrado" };

export class UserController {
  async index(req: Request, res: Response, next: NextFunction): Promise<void> {
    try { res.json(await userService.findAll(parseListQuery(req.query))); }
    catch (err) { next(err); }
  }

  async show(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.findById(Number(req.params.id));
      if (!user) { res.status(404).json(NOT_FOUND); return; }
      res.json(user);
    } catch (err) { next(err); }
  }

  async store(req: Request, res: Response, next: NextFunction): Promise<void> {
    try { res.status(201).json(await userService.create(req.body)); }
    catch (err) { next(err); }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.update(Number(req.params.id), req.body);
      if (!user) { res.status(404).json(NOT_FOUND); return; }
      res.json(user);
    } catch (err) { next(err); }
  }

  async destroy(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);
      if (id === req.auth?.sub) {
        res.status(409).json({ message: "Você não pode excluir o próprio usuário" });
        return;
      }
      if (!(await userService.delete(id))) { res.status(404).json(NOT_FOUND); return; }
      res.status(204).send();
    } catch (err) { next(err); }
  }
}
