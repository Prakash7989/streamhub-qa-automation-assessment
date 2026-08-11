export type Movie = { id: number; title: string; genre: string; year: number; rating: number; available: boolean };
export type MoviesResponse = { data: Movie[]; pagination: { page: number; limit: number; total: number; totalPages: number } };
