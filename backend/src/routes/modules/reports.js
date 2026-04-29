import { Router } from "express";

const reports = [
  {
    id: "REP-101",
    type: "Embouteillage",
    location: "Rond-point Liberté 6",
    status: "pending",
  },
  {
    id: "REP-102",
    type: "Accident",
    location: "VDN, pres du CICES",
    status: "validated",
  },
];

export const reportsRouter = Router();

reportsRouter.get("/", (_request, response) => {
  response.json(reports);
});

reportsRouter.post("/", (request, response) => {
  const payload = request.body ?? {};

  response.status(201).json({
    id: `REP-${Date.now()}`,
    ...payload,
    status: "pending",
  });
});

reportsRouter.patch("/:id/validate", (request, response) => {
  response.json({
    id: request.params.id,
    status: "validated",
  });
});

reportsRouter.patch("/:id/reject", (request, response) => {
  response.json({
    id: request.params.id,
    status: "rejected",
  });
});
