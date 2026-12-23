import { createServer } from "node:http";
import { mkdir } from "node:fs/promises";
import { app } from "./app.js";
import { config } from "./config.js";
import { pool } from "./db.js";
import { ensureSchema } from "./ensureSchema.js";

await mkdir(config.uploadDirectory, { recursive: true });
await ensureSchema();
await pool.query("SELECT 1");

const server = createServer(app);
server.listen(config.port, () => {
  console.log(`CareCheck API listening on port ${config.port}`);
});

async function shutdown(signal) {
  console.log(`${signal} received; closing CareCheck API`);
  server.close(async (error) => {
    await pool.end();
    if (error) {
      console.error("Could not close the HTTP server cleanly", error);
      process.exitCode = 1;
    }
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
