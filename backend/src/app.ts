import express, { type Request, type Response } from "express";
import movies from "./data/movies.json" with { type: "json" };

type Movie = (typeof movies)[number];
const allowedSorts: (keyof Movie)[] = ["title", "year", "rating"];

function integerQuery(value: unknown, name: string, minimum: number, fallback: number): number | string {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^\d+$/.test(value)) return `${name} must be an integer`;
  const parsed = Number(value);
  return parsed >= minimum ? parsed : `${name} must be at least ${minimum}`;
}

export function createApp() {
  const app = express();
  app.use(express.json());
  // Allows the local React development server (port 5173) to call this API.
  app.use((_req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "http://localhost:5173");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    next();
  });

  app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));

  app.get("/api/genres", (_req, res) => {
    const genres = [...new Set(movies.map((movie) => movie.genre))].sort();
    res.status(200).json({ data: genres, count: genres.length });
  });

  app.get("/api/movies/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "id must be a positive integer" });
    const movie = movies.find((item) => item.id === id);
    return movie ? res.status(200).json({ data: movie }) : res.status(404).json({ error: "movie not found" });
  });

  app.get("/api/movies", (req: Request, res: Response) => {
    const { genre, search, sort = "title", order = "asc" } = req.query;
    const page = integerQuery(req.query.page, "page", 1, 1);
    const limit = integerQuery(req.query.limit, "limit", 1, 10);
    if (typeof page === "string") return res.status(400).json({ error: page });
    if (typeof limit === "string" || limit > 50) return res.status(400).json({ error: typeof limit === "string" ? limit : "limit must be at most 50" });
    if (typeof genre === "string" && !movies.some((movie) => movie.genre.toLowerCase() === genre.toLowerCase())) {
      return res.status(400).json({ error: `unsupported genre: ${genre}` });
    }
    if (typeof search !== "undefined" && (typeof search !== "string" || !search.trim())) return res.status(400).json({ error: "search must be a non-empty string" });
    if (typeof sort !== "string" || !allowedSorts.includes(sort as keyof Movie)) return res.status(400).json({ error: "sort must be title, year, or rating" });
    if (order !== "asc" && order !== "desc") return res.status(400).json({ error: "order must be asc or desc" });

    let filtered = [...movies];
    if (typeof genre === "string") filtered = filtered.filter((movie) => movie.genre.toLowerCase() === genre.toLowerCase());
    if (typeof search === "string") filtered = filtered.filter((movie) => movie.title.toLowerCase().includes(search.toLowerCase()));
    filtered.sort((a, b) => {
      const left = a[sort as keyof Movie]; const right = b[sort as keyof Movie];
      const result = typeof left === "string" ? left.localeCompare(right as string) : (left as number) - (right as number);
      return order === "asc" ? result : -result;
    });
    const total = filtered.length;
    const data = filtered.slice((page - 1) * limit, page * limit);
    return res.status(200).json({ data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  });

  app.use((_req, res) => res.status(404).json({ error: "route not found" }));
  return app;
}
