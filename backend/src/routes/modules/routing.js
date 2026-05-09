import express from "express";

export const routingRouter = express.Router();

const OSRM_BASE_URL = process.env.OSRM_BASE_URL ?? "https://router.project-osrm.org";

function mapPreferenceToExclude(preference) {
  if (preference === "economy") {
    return "toll";
  }

  return "";
}

routingRouter.post("/route", async (req, res) => {
  try {
    const {
      startLat,
      startLng,
      endLat,
      endLng,
      preference = "fastest",
      alternatives = true,
    } = req.body ?? {};

    if ([startLat, startLng, endLat, endLng].some((value) => value === undefined || value === null)) {
      return res.status(400).json({
        message: "Les coordonnees de depart et de destination sont obligatoires.",
      });
    }

    const coordinates = `${startLng},${startLat};${endLng},${endLat}`;
    const params = new URLSearchParams({
      alternatives: alternatives ? "true" : "false",
      geometries: "geojson",
      overview: "full",
      steps: "true",
      annotations: "distance,duration",
    });

    const exclude = mapPreferenceToExclude(preference);
    if (exclude) {
      params.set("exclude", exclude);
    }

    const response = await fetch(`${OSRM_BASE_URL}/route/v1/driving/${coordinates}?${params.toString()}`, {
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`OSRM error ${response.status}`);
    }

    const payload = await response.json();

    if (!payload.routes?.length) {
      return res.status(404).json({
        message: "Aucun itineraire trouve pour ces coordonnees.",
      });
    }

    const routes = payload.routes.map((route, index) => ({
      id: `osrm-route-${index + 1}`,
      distanceMeters: route.distance,
      durationSeconds: route.duration,
      geometry: route.geometry?.coordinates?.map(([lng, lat]) => [lat, lng]) ?? [],
      summary: route.legs?.[0]?.summary ?? "",
      steps:
        route.legs?.flatMap((leg) =>
          leg.steps.map((step) => ({
            name: step.name,
            mode: step.mode,
            distanceMeters: step.distance,
            durationSeconds: step.duration,
            instruction: step.maneuver?.modifier
              ? `${step.maneuver.type} ${step.maneuver.modifier}`.trim()
              : step.maneuver?.type ?? "continuer",
          })),
        ) ?? [],
    }));

    return res.json({
      routes,
      waypoints:
        payload.waypoints?.map((waypoint) => ({
          name: waypoint.name,
          distanceMeters: waypoint.distance,
          coordinates: [waypoint.location[1], waypoint.location[0]],
        })) ?? [],
    });
  } catch (error) {
    console.error("Erreur OSRM:", error);
    return res.status(500).json({
      message: "Le calcul d'itineraire a echoue.",
    });
  }
});

export default routingRouter;
