import { type IWorldOptions, World, setWorldConstructor } from "@cucumber/cucumber";
import type { APIRequestContext, APIResponse, Browser, BrowserContext, Page } from "@playwright/test";

export class CustomWorld extends World {
  api!: APIRequestContext;
  response!: APIResponse;
  responseBody!: any;
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  constructor(options: IWorldOptions) { super(options); }
}
setWorldConstructor(CustomWorld);
