import "dotenv/config";
import { After, AfterAll, Before, BeforeAll, setDefaultTimeout } from "@cucumber/cucumber";
import { request } from "@playwright/test";
import type { Server } from "node:http";
import { createApp } from "../../src/app.ts";
import { CustomWorld } from "./world.ts";

let server: Server;
const port = Number(process.env.API_PORT ?? 3000);
setDefaultTimeout(30_000);

BeforeAll(async () => {
  server = createApp().listen(port);
  await new Promise<void>((resolve) => server.once("listening", resolve));
});
Before(async function (this: CustomWorld) {
  this.api = await request.newContext({ baseURL: process.env.API_BASE_URL ?? `http://127.0.0.1:${port}` });
});
After(async function (this: CustomWorld) {
  await this.api?.dispose();
  await this.context?.close();
  await this.browser?.close();
});
AfterAll(async () => { await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve())); });
