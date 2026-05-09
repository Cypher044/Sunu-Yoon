import cors from "cors";
import express from "express";
import morgan from "morgan";
import { checkDatabaseConnection } from "./db/pool.js";
import { apiRouter } from "./routes/index.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: [
        "http://127.0.0.1:4174",
        "http://127.0.0.1:4175",
        "http://localhost:4174",
        "http://localhost:4175",
        process.env.FRONTEND_URL
      ].filter(Boolean),
    }),
  );
  app.use(express.json());
  app.use(morgan("dev"));

  app.get("/health", (_request, response) => {
    response.json({
      status: "ok",
      service: "sunu-yoon-api",
      timestamp: new Date().toISOString(),
    });
  });

  app.get("/health/db", async (_request, response, next) => {
    try {
      const db = await checkDatabaseConnection();

      response.json({
        status: "ok",
        database: db.database,
        user: db.user,
        serverTime: db.server_time,
      });
    } catch (error) {
      next(error);
    }
  });

  app.use("/api", apiRouter);

  app.use((error, _request, response, _next) => {
    console.error(error);
    response.status(500).json({
      message: "Une erreur interne est survenue.",
    });
  });

  return app;
}
