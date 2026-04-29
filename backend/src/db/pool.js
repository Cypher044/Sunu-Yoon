import pg from "pg";
import { getDatabaseConfig } from "./config.js";

const { Pool } = pg;

export const pool = new Pool(getDatabaseConfig());

export async function runQuery(text, params = []) {
  return pool.query(text, params);
}

export async function checkDatabaseConnection() {
  const result = await runQuery("select current_database() as database, current_user as user, now() as server_time");
  return result.rows[0];
}
