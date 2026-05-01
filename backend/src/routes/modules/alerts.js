import { Router } from "express";
import { runQuery } from "../../db/pool.js";

export const alertsRouter = Router();

alertsRouter.get("/", async (_request, response, next) => {
  try {
    const result = await runQuery(
      `
        select
          id,
          title,
          alert_type,
          source,
          description,
          status,
          starts_at,
          ends_at,
          location_label,
          created_at
        from alerts
        order by created_at desc
      `,
    );

    response.json(
      result.rows.map((row) => ({
        id: `ALT-${row.id}`,
        dbId: row.id,
        title: row.title,
        type: row.alert_type,
        source: row.source,
        description: row.description,
        status: row.status,
        location: row.location_label,
        startsAt: row.starts_at,
        endsAt: row.ends_at,
        createdAt: row.created_at,
      })),
    );
  } catch (error) {
    next(error);
  }
});

alertsRouter.post("/", async (request, response, next) => {
  try {
    const { title, type, location, description, startsAt, endsAt } = request.body ?? {};

    if (!title?.trim() || !type?.trim() || !location?.trim()) {
      return response.status(400).json({
        message: "Les champs title, type et location sont obligatoires.",
      });
    }

    const result = await runQuery(
      `
        insert into alerts (
          title,
          alert_type,
          source,
          description,
          status,
          starts_at,
          ends_at,
          location_label
        )
        values ($1, $2, 'Ministere', $3, 'active', $4, $5, $6)
        returning
          id,
          title,
          alert_type,
          source,
          description,
          status,
          starts_at,
          ends_at,
          location_label,
          created_at
      `,
      [
        title.trim(),
        type.trim(),
        description?.trim() || null,
        startsAt || null,
        endsAt || null,
        location.trim(),
      ],
    );

    const row = result.rows[0];

    return response.status(201).json({
      id: `ALT-${row.id}`,
      dbId: row.id,
      title: row.title,
      type: row.alert_type,
      source: row.source,
      description: row.description,
      status: row.status,
      location: row.location_label,
      startsAt: row.starts_at,
      endsAt: row.ends_at,
      createdAt: row.created_at,
    });
  } catch (error) {
    return next(error);
  }
});
