import { createApp } from "./app.js";
import { loadEnv } from "./config/load-env.js";

loadEnv();

const app = createApp();
const port = Number(process.env.PORT ?? 4000);

app.listen(port, () => {
  console.log(`SUNU YOON API running on http://127.0.0.1:${port}`);
});
