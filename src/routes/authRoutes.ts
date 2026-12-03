import { Router } from "express";
import { AuthController } from "../controllers/AuthController";
import { validate } from "../middlewares/validate";
import { requireAuth } from "../middlewares/auth";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "../validators/userSchemas";

const router = Router();
const ctrl = new AuthController();

router.post("/login", validate(loginSchema), ctrl.login.bind(ctrl));
router.post("/register", validate(registerSchema), ctrl.register.bind(ctrl));
router.post("/forgot-password", validate(forgotPasswordSchema), ctrl.forgotPassword.bind(ctrl));
router.post("/reset-password", validate(resetPasswordSchema), ctrl.resetPassword.bind(ctrl));
router.get("/me", requireAuth, ctrl.me.bind(ctrl));

export default router;
