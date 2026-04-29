import { Router } from "express";

const alerts = [
  {
    id: "ALT-201",
    type: "Deviation",
    title: "Deviation officielle",
    location: "Avenue Cheikh Anta Diop",
    source: "Ministere",
    status: "active",
  },
  {
    id: "ALT-202",
    type: "Travaux",
    title: "Travaux programmes",
    location: "Keur Massar",
    source: "Ministere",
    status: "scheduled",
  },
];

export const alertsRouter = Router();

alertsRouter.get("/", (_request, response) => {
  response.json(alerts);
});

alertsRouter.post("/", (request, response) => {
  const payload = request.body ?? {};

  response.status(201).json({
    id: `ALT-${Date.now()}`,
    ...payload,
    status: "active",
  });
});
