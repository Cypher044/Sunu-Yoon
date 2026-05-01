import dotenv from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const currentFilePath = fileURLToPath(import.meta.url);
const currentDir = dirname(currentFilePath);
const envPath = resolve(currentDir, "..", "..", ".env");

export function loadEnv() {
  dotenv.config({ path: envPath });
}
