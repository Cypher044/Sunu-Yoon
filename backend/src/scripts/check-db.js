import { loadEnv } from "../config/load-env.js";

loadEnv();

const { checkDatabaseConnection, closePool } = await import("../db/pool.js");

try {
  const status = await checkDatabaseConnection();
  console.log("Database connection OK");
  console.log(`database=${status.database}`);
  console.log(`user=${status.user}`);
  console.log(`server_time=${status.server_time.toISOString()}`);
} catch (error) {
  console.error("Database connection failed");
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await closePool();
}
