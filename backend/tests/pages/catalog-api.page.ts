import type { APIRequestContext, APIResponse } from "@playwright/test";

export class CatalogApiPage {
  private readonly api: APIRequestContext;
  constructor(api: APIRequestContext) { this.api = api; }
  movies(query = ""): Promise<APIResponse> { return this.api.get(`/api/movies${query ? `?${query}` : ""}`); }
  movie(id: number): Promise<APIResponse> { return this.api.get(`/api/movies/${id}`); }
  genres(): Promise<APIResponse> { return this.api.get("/api/genres"); }
}
