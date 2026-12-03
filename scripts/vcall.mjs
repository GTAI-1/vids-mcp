// Call one tool from a terminal, through a real MCP client. Usage: node scripts/vcall.mjs <tool> '<json args>'
// Example: node scripts/vcall.mjs vids_status
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
const [, , name, json] = process.argv;
if (!name) throw new Error("Usage: node scripts/vcall.mjs <tool> '<json args>'");
const c = new Client({ name: "vcall", version: "1" });
await c.connect(new StdioClientTransport({ command: "node", args: [fileURLToPath(new URL("../dist/index.js", import.meta.url))], env: process.env }));
const t0 = Date.now();
let r = await c.callTool({ name, arguments: JSON.parse(json ?? "{}") }, undefined, { timeout: 60000 });
let body;
try { body = JSON.parse(r.content[0].text); } catch { body = { error: r.content[0].text }; }
while (body.still_working) {
  r = await c.callTool({ name: "vids_wait", arguments: { task_id: body.task_id } }, undefined, { timeout: 60000 });
  const t = JSON.parse(r.content[0].text);
  body = t.status === "running" ? body : t.status === "done" ? t.result : { error: t.error ?? t.note };
}
console.log(`=== ${name} (${((Date.now() - t0) / 1000).toFixed(0)} s)\n${JSON.stringify(body, null, 1)}`);
await c.close();
