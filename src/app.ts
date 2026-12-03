import "./validators/zodPt";
import "reflect-metadata";
import fs from "fs";
import path from "path";
import express from "express";
import cors from "cors";
import { AppDataSource } from "./config/database";
import routes from "./routes";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();
const WEB_DIST = path.join(__dirname, "..", "web", "dist");
const hasWeb = fs.existsSync(path.join(WEB_DIST, "index.html"));

app.disable("x-powered-by");
const origins = process.env.CORS_ORIGIN?.split(",").map((o) => o.trim()).filter(Boolean);
app.use(cors({ origin: origins?.length ? origins : false }));
app.use(express.json({ limit: "100kb" }));

const directory = {
  name: "Baião API",
  version: "2.0.0",
  endpoints: {
    auth: "/api/v1/auth",
    users: "/api/v1/users",
    products: "/api/v1/products",
    catalogs: "/api/v1/catalogs",
    stats: "/api/v1/stats",
    health: "/health",
    ready: "/ready",
  },
};

app.get("/api", (_req, res) => res.json(directory));
app.use("/api/v1", routes);
app.use("/api", (_req, res) => { res.status(404).json({ message: "Rota não encontrada" }); });

app.get("/health", (_req, res) => res.json({ status: "ok" }));
app.get("/ready", async (_req, res) => {
  try { await AppDataSource.query("SELECT 1"); res.json({ status: "ready" }); }
  catch { res.status(503).json({ status: "unavailable" }); }
});

if (hasWeb) {
  // Front-end React (build do Vite) servido pela própria API.
  app.use(express.static(WEB_DIST, { index: false, maxAge: "1h" }));
  app.get("*", (req, res, next) => {
    if (req.method !== "GET" || !req.accepts("html")) return next();
    res.sendFile(path.join(WEB_DIST, "index.html"));
  });
} else {
  app.get("/", (_req, res) => res.json(directory));
}

app.use((_req, res) => { res.status(404).json({ message: "Rota não encontrada" }); });
app.use(errorHandler);

export default app;
