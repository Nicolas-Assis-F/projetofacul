import { Router } from "express";
import { ProductController } from "../controllers/ProductController";
import { validate } from "../middlewares/validate";
import { validateId } from "../middlewares/validateParams";
import { requireAuth } from "../middlewares/auth";
import { createProductSchema, updateProductSchema } from "../validators/productSchemas";

const router = Router();
router.param("id", validateId);
const ctrl = new ProductController();

// Leitura pública (catálogo); escrita exige login.
router.get("/", ctrl.index.bind(ctrl));
router.get("/slug/:slug", ctrl.showBySlug.bind(ctrl));
router.get("/:id", ctrl.show.bind(ctrl));
router.post("/", requireAuth, validate(createProductSchema), ctrl.store.bind(ctrl));
router.put("/:id", requireAuth, validate(updateProductSchema), ctrl.update.bind(ctrl));
router.delete("/:id", requireAuth, ctrl.destroy.bind(ctrl));

export default router;
