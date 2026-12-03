import { Router } from "express";
import authRoutes from "./authRoutes";
import userRoutes from "./userRoutes";
import productRoutes from "./productRoutes";
import catalogRoutes from "./catalogRoutes";
import statsRoutes from "./statsRoutes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/catalogs", catalogRoutes);
router.use("/users", userRoutes);
router.use("/products", productRoutes);
router.use("/stats", statsRoutes);

export default router;
