import { Router } from "express";
import { alertsRouter } from "./modules/alerts.js";
import { reportsRouter } from "./modules/reports.js";
import { routesRouter } from "./modules/routes.js";
import { usersRouter } from "./modules/users.js";

export const apiRouter = Router();

apiRouter.get("/", (_request, response) => {
  response.json({
    name: "SUNU YOON API",
    version: "0.1.0",
    modules: ["users", "routes", "alerts", "reports"],
  });
});

apiRouter.use("/users", usersRouter);
apiRouter.use("/routes", routesRouter);
apiRouter.use("/alerts", alertsRouter);
apiRouter.use("/reports", reportsRouter);
