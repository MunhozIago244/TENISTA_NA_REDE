import cors from "cors";
import express from "express";

import { errorMiddleware } from "./middlewares/errorMiddleware.js";
import authRoutes from "./modules/auth/authRoutes.js";
import postRoutes from "./modules/posts/postRoutes.js";
import projectRoutes from "./modules/projects/projectRoutes.js";
import statusRoutes from "./routes/statusRoutes.js";

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.use("/", statusRoutes);
  app.use("/auth", authRoutes);
  app.use("/posts", postRoutes);
  app.use("/projects", projectRoutes);

  app.use((req, res) => {
    return res.status(404).json({
      erro: "Rota nao encontrada.",
    });
  });

  app.use(errorMiddleware);

  return app;
}
