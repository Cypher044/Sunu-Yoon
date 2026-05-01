import pg from "pg";
import { getDatabaseConfig } from "./config.js";

const { Pool } = pg;

let poolInstance;

export function getPool() {
  if (!poolInstance) {
    poolInstance = new Pool(getDatabaseConfig());
  }

  return poolInstance;
}

export async function runQuery(text, params = []) {
  return getPool().query(text, params);
}

export async function checkDatabaseConnection() {
  const result = await runQuery("select current_database() as database, current_user as user, now() as server_time");
  return result.rows[0];
}

export async function closePool() {
  if (poolInstance) {
    await poolInstance.end();
    poolInstance = undefined;
  }
}
