import { spawn } from "node:child_process";

const host = process.env.HOST || "127.0.0.1";
const port = process.env.PORT || "5173";

const child = spawn(
  process.platform === "win32" ? "npx.cmd" : "npx",
  ["vite", "--host", host, "--port", port, "--strictPort"],
  {
    stdio: "inherit",
    shell: process.platform === "win32",
    env: process.env,
  }
);

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
