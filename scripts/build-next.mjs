import { spawnSync } from "node:child_process";
import { closeSync, openSync } from "node:fs";
import { resolve } from "node:path";

const executable = process.platform === "win32" ? "npx.cmd" : "npx";
const usesBuildDatabase = !process.env.DATABASE_URL;
const env = {
  ...process.env,
  DATABASE_URL: process.env.DATABASE_URL || "file:./build.db"
};

if (usesBuildDatabase) {
  closeSync(openSync(resolve(process.cwd(), "prisma/build.db"), "a"));
}

function run(args) {
  const result = spawnSync(executable, args, {
    cwd: process.cwd(),
    env,
    stdio: "inherit"
  });

  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}

run(["prisma", "generate"]);
run(["prisma", "migrate", "deploy"]);
run(["next", "build"]);
