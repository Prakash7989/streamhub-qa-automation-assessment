import type { MoviesResponse } from "./types";

const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:3000";

export async function getGenres(): Promise<string[]> {
  const response = await fetch(`${baseUrl}/api/genres`);
  if (!response.ok) throw new Error("Could not load genres");
  return (await response.json()).data;
}

export async function getMovies(query: URLSearchParams): Promise<MoviesResponse> {
  const response = await fetch(`${baseUrl}/api/movies?${query}`);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? "Could not load movies");
  }
  return response.json();
}
