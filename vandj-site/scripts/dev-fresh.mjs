import { rmSync } from "node:fs";
import net from "node:net";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const portFlag = args.findIndex((arg) => arg === "--port" || arg === "-p");
const port = Number(portFlag >= 0 ? args[portFlag + 1] : 3000) || 3000;

function portAvailable(value) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.once("error", () => resolve(false));
    server.listen({ port: value, host: "::" }, () => server.close(() => resolve(true)));
  });
}

if (!(await portAvailable(port))) {
  console.error(`Port ${port} is already in use. Stop the existing development server before running dev:fresh.`);
  console.error("No build files were deleted.");
  process.exit(1);
}

for (const directory of [".next", ".next-dev"]) {
  rmSync(directory, { recursive: true, force: true });
}

const nextBin = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
const child = spawn(process.execPath, [nextBin, "dev", ...args], {
  stdio: "inherit",
  env: process.env,
});

child.once("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});
