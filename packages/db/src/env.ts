import fs from "node:fs";
import path from "node:path";

export function loadDbEnv(): void {
  if (process.env.DATABASE_URL || typeof process.loadEnvFile !== "function") {
    return;
  }

  const candidates = [
    path.resolve(process.cwd(), "../../.env"),
    path.resolve(process.cwd(), ".env"),
  ];
  const envPath = candidates.find((candidate) => fs.existsSync(candidate));
  if (envPath) {
    process.loadEnvFile(envPath);
  }
}
