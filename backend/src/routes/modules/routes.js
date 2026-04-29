import { Router } from "express";

export const routesRouter = Router();

routesRouter.post("/search", (request, response) => {
  const { origin, destination, preference = "fastest" } = request.body ?? {};

  response.json({
    query: {
      origin,
      destination,
      preference,
    },
    options: [
      {
        id: "route-1",
        label: "Itineraire rapide",
        durationMinutes: 24,
        distanceKm: 12.4,
      },
      {
        id: "route-2",
        label: "Itineraire fluide",
        durationMinutes: 29,
        distanceKm: 13.8,
      },
    ],
  });
});
