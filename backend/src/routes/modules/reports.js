import { Router } from "express";
import { runQuery } from "../../db/pool.js";

export const reportsRouter = Router();

reportsRouter.get("/", async (_request, response, next) => {
  try {
    const result = await runQuery(
      `
        select
          id,
          report_type,
          status,
          description,
          location_label,
          created_at,
          updated_at
        from incident_reports
        order by created_at desc
      `,
    );

    response.json(
      result.rows.map((row) => ({
        id: `REP-${row.id}`,
        dbId: row.id,
        type: row.report_type,
        location: row.location_label,
        status: row.status,
        description: row.description,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        author: "Usager",
      })),
    );
  } catch (error) {
    next(error);
  }
});

reportsRouter.post("/", async (request, response, next) => {
  try {
    const { type, location, description } = request.body ?? {};

    if (!type?.trim() || !location?.trim()) {
      return response.status(400).json({
        message: "Les champs type et location sont obligatoires.",
      });
    }

    const result = await runQuery(
      `
        insert into incident_reports (
          report_type,
          status,
          description,
          location_label
        )
        values ($1, 'pending', $2, $3)
        returning
          id,
          report_type,
          status,
          description,
          location_label,
          created_at,
          updated_at
      `,
      [type.trim(), description?.trim() || null, location.trim()],
    );

    const row = result.rows[0];

    return response.status(201).json({
      id: `REP-${row.id}`,
      dbId: row.id,
      type: row.report_type,
      location: row.location_label,
      status: row.status,
      description: row.description,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      author: "Usager",
    });
  } catch (error) {
    return next(error);
  }
});

reportsRouter.patch("/:id/validate", async (request, response, next) => {
  try {
    const numericId = Number.parseInt(request.params.id.replace("REP-", ""), 10);

    if (Number.isNaN(numericId)) {
      return response.status(400).json({ message: "Identifiant de signalement invalide." });
    }

    const result = await runQuery(
      `
        update incident_reports
        set status = 'validated',
            updated_at = now()
        where id = $1
        returning id, status
      `,
      [numericId],
    );

    if (!result.rowCount) {
      return response.status(404).json({ message: "Signalement introuvable." });
    }

    return response.json({
      id: `REP-${result.rows[0].id}`,
      status: result.rows[0].status,
    });
  } catch (error) {
    return next(error);
  }
});

reportsRouter.patch("/:id/reject", async (request, response, next) => {
  try {
    const numericId = Number.parseInt(request.params.id.replace("REP-", ""), 10);

    if (Number.isNaN(numericId)) {
      return response.status(400).json({ message: "Identifiant de signalement invalide." });
    }

    const result = await runQuery(
      `
        update incident_reports
        set status = 'rejected',
            updated_at = now()
        where id = $1
        returning id, status
      `,
      [numericId],
    );

    if (!result.rowCount) {
      return response.status(404).json({ message: "Signalement introuvable." });
    }

    return response.json({
      id: `REP-${result.rows[0].id}`,
      status: result.rows[0].status,
    });
  } catch (error) {
    return next(error);
  }
});
