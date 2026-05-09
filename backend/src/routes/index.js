import { Router } from "express";
import { alertsRouter } from "./modules/alerts.js";
import { reportsRouter } from "./modules/reports.js";
import { routesRouter } from "./modules/routes.js";
import { usersRouter } from "./modules/users.js";
import { routingRouter } from "./modules/routing.js";
import { searchRouter } from "./modules/search.js";

export const apiRouter = Router();

apiRouter.get("/", (_request, response) => {
  response.json({
    name: "SUNU YOON API",
    version: "0.1.0",
    modules: ["users", "routes", "alerts", "reports", "routing", "search"],
  });
});

apiRouter.use("/users", usersRouter);
apiRouter.use("/routes", routesRouter);
apiRouter.use("/alerts", alertsRouter);
apiRouter.use("/reports", reportsRouter);
apiRouter.use("/routing", routingRouter);
apiRouter.use("/search", searchRouter);
