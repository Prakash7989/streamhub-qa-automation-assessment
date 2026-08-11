import { Then, When } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CatalogApiPage } from "../pages/catalog-api.page.ts";
import { CustomWorld } from "../support/world.ts";

function page(world: CustomWorld) { return new CatalogApiPage(world.api); }
async function save(world: CustomWorld, response: any) { world.response = response; world.responseBody = await response.json(); }

When("I request movies with genre {string}, sorted by {string} in {string} order, page {int} and limit {int}", async function (this: CustomWorld, genre, sort, order, pageNumber, limit) {
  await save(this, await page(this).movies(new URLSearchParams({ genre, sort, order, page: String(pageNumber), limit: String(limit) }).toString()));
});
When("I search movies for {string}", async function (this: CustomWorld, search) { await save(this, await page(this).movies(new URLSearchParams({ search }).toString())); });
When("I request movie {int}", async function (this: CustomWorld, id) { await save(this, await page(this).movie(id)); });
When("I request the supported genres", async function (this: CustomWorld) { await save(this, await page(this).genres()); });
When("I request movies with raw query {string}", async function (this: CustomWorld, query) { await save(this, await page(this).movies(query)); });
Then("the API response status is {int}", function (this: CustomWorld, status) { expect(this.response.status()).toBe(status); });
Then("the movie response contains {int} item with pagination page {int} and limit {int}", function (this: CustomWorld, count, pageNumber, limit) { expect(this.responseBody.data).toHaveLength(count); expect(this.responseBody.pagination).toMatchObject({ page: pageNumber, limit }); });
Then("every returned movie has genre {string}", function (this: CustomWorld, genre) { expect(this.responseBody.data.every((movie: any) => movie.genre === genre)).toBeTruthy(); });
Then("the first movie title is {string}", function (this: CustomWorld, title) { expect(this.responseBody.data[0].title).toBe(title); });
Then("the movie response has id {int} and title {string}", function (this: CustomWorld, id, title) { expect(this.responseBody.data).toMatchObject({ id, title }); });
Then("the genre response contains {string}", function (this: CustomWorld, genre) { expect(this.responseBody.data).toContain(genre); });
Then("the error response contains {string}", function (this: CustomWorld, message) { expect(this.responseBody.error).toContain(message); });
