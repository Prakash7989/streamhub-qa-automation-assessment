import { FormEvent, useEffect, useMemo, useState } from "react";
import { getGenres, getMovies } from "./api";
import type { Movie, MoviesResponse } from "./types";

type Section = "api" | "automation" | "emi" | "sql";
const initialResults: MoviesResponse = { data: [], pagination: { page: 1, limit: 6, total: 0, totalPages: 0 } };

export default function App() {
  const [section, setSection] = useState<Section>("api");
  return <main>
    <header className="hero"><div className="topline"><p className="eyebrow">STREAMHUB</p><span>QA Automation Assessment</span></div>
      <h1>Section B workspace.</h1><p className="intro">One interface for the API product, automation evidence, EMI coverage, and SQL solutions.</p>
      <nav className="section-nav" aria-label="Assessment sections">
        <NavButton active={section === "api"} onClick={() => setSection("api")} label="B1 API Explorer" />
        <NavButton active={section === "automation"} onClick={() => setSection("automation")} label="B2 API Automation" />
        <NavButton active={section === "emi"} onClick={() => setSection("emi")} label="B3 EMI UI Tests" />
        <NavButton active={section === "sql"} onClick={() => setSection("sql")} label="B4 SQL Challenges" />
      </nav>
    </header>
    <section className="workspace">
      {section === "api" && <ApiExplorer />}
      {section === "automation" && <Automation />}
      {section === "emi" && <EmiCoverage />}
      {section === "sql" && <SqlChallenges />}
    </section>
  </main>;
}

function NavButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return <button className={active ? "active" : ""} onClick={onClick} aria-current={active ? "page" : undefined}>{label}</button>;
}

function ApiExplorer() {
  const [genres, setGenres] = useState<string[]>([]); const [results, setResults] = useState<MoviesResponse>(initialResults);
  const [search, setSearch] = useState(""); const [genre, setGenre] = useState(""); const [sort, setSort] = useState("rating"); const [order, setOrder] = useState("desc");
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  const totalLabel = useMemo(() => results.pagination.total === 1 ? "1 title" : `${results.pagination.total} titles`, [results.pagination.total]);
  async function load(page = 1) { setLoading(true); setError(""); try { const query = new URLSearchParams({ page: String(page), limit: "6", sort, order }); if (genre) query.set("genre", genre); if (search.trim()) query.set("search", search.trim()); setResults(await getMovies(query)); } catch (reason) { setError(reason instanceof Error ? reason.message : "Something went wrong"); } finally { setLoading(false); } }
  useEffect(() => { getGenres().then(setGenres).catch(() => setError("Could not load filter options")); }, []); useEffect(() => { void load(1); }, [genre, sort, order]);
  function submit(event: FormEvent) { event.preventDefault(); void load(1); }
  return <><SectionHeading number="B1" title="Catalog API Explorer" description="Live frontend for the Express API. Search, filter, sort, and paginate data returned from the mock JSON database." />
    <form className="filters" onSubmit={submit}><label className="search"><span className="sr-only">Search by title</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search titles..." /></label><label><span>Genre</span><select value={genre} onChange={(event) => setGenre(event.target.value)}><option value="">All genres</option>{genres.map((item) => <option key={item}>{item}</option>)}</select></label><label><span>Sort</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="rating">Rating</option><option value="title">Title</option><option value="year">Year</option></select></label><button type="button" className="sort" onClick={() => setOrder(order === "asc" ? "desc" : "asc")}>{order === "asc" ? "Ascending" : "Descending"}</button><button type="submit">Search</button></form>
    <div className="catalog-heading"><h2>Explore</h2><p>{loading ? "Loading catalog..." : totalLabel}</p></div>{error && <div className="error" role="alert">{error}. Start the backend with <code>cd backend; npm start</code>.</div>}{!error && !loading && <div className="movie-grid">{results.data.map((movie) => <MovieCard key={movie.id} movie={movie} />)}</div>}{!error && !loading && !results.data.length && <p className="empty">No titles match those filters.</p>}{results.pagination.totalPages > 1 && <nav className="pagination" aria-label="Movie pages"><button disabled={results.pagination.page === 1} onClick={() => void load(results.pagination.page - 1)}>Previous</button><span>Page {results.pagination.page} of {results.pagination.totalPages}</span><button disabled={results.pagination.page === results.pagination.totalPages} onClick={() => void load(results.pagination.page + 1)}>Next</button></nav>}</>;
}

function Automation() { return <><SectionHeading number="B2" title="Playwright API automation" description="Cucumber feature scenarios exercise valid requests, invalid parameters, response shapes, and API error handling." /><div className="metric-grid"><Metric value="10" label="API scenarios passed" /><Metric value="51" label="API steps passed" /><Metric value="200 / 400 / 404" label="Validated status codes" /></div><div className="two-col"><Card title="Happy paths"><ul><li>List available genres</li><li>Retrieve a movie by ID</li><li>Search by title</li><li>Filter, sort, and paginate movies</li></ul></Card><Card title="Validation and edge cases"><ul><li>Page below 1</li><li>Limit above 50</li><li>Unsupported sort field and genre</li><li>Empty search and missing movie</li></ul></Card></div><CodeBlock title="Run API automation">cd backend{`\n`}npm run test:api</CodeBlock><p className="note">The Cucumber JSON report is generated at <code>backend/artifacts/cucumber-report.json</code>.</p></> }

function EmiCoverage() { return <><SectionHeading number="B3" title="EMI Calculator UI automation" description="Playwright opens the public EMI Calculator and validates calculations and Highcharts visualisations." /><div className="metric-grid"><Metric value="3" label="UI scenarios passed" /><Metric value="22" label="UI steps passed" /><Metric value="2 charts" label="Pie and bar chart coverage" /></div><div className="scenario-grid"><Card title="Home Loan Pie Chart"><p><b>Scenario A:</b> 25L, 10%, 10 years</p><p><b>Scenario B:</b> 50L, 7.5%, 15 years</p><ul><li>Calculates EMI independently</li><li>Matches the displayed EMI</li><li>Checks pie-chart values are positive</li></ul></Card><Card title="Personal Loan Bar Chart"><p><b>Scenario:</b> 10L, 12%, 5 years</p><ul><li>Updates the payment schedule month</li><li>Checks bar-chart visibility and count</li><li>Reads positive values from a tooltip</li></ul></Card></div><div className="action-row"><CodeBlock title="Run browser automation">cd backend{`\n`}npm run test:emi</CodeBlock><a className="external-link" href="https://emicalculator.net/" target="_blank" rel="noreferrer">Open EMI Calculator ↗</a></div><p className="note">This suite requires Chromium: <code>cd backend; npx playwright install chromium</code>.</p></> }

function SqlChallenges() { const transferCondition = "returned.amount BETWEEN outgoing.amount * 0.9 AND outgoing.amount * 1.1\\nAND returned.occurred_at <= outgoing.occurred_at + interval '24 hours'"; return <><SectionHeading number="B4" title="SQL challenges" description="PostgreSQL schemas, sample data, queries, and expected outputs are supplied in the backend SQL folder." /><div className="two-col"><Card title="1. Round-trip transfers"><p>Find reciprocal payments made within 24 hours where the return amount is within 10% of the original transfer.</p><CodeBlock title="Core condition">{transferCondition}</CodeBlock><p className="result">Expected match: A → B sends 1000.00; B → A returns 1075.00.</p></Card><Card title="2. IPL scoring streaks"><p>Find players scoring 30+ runs in at least three consecutive matches, returning the date each streak starts.</p><CodeBlock title="Approach">row_number() OVER (PARTITION BY player_name ORDER BY match_date){`\n`}-- gaps-and-islands grouping</CodeBlock><p className="result">Expected: Ruturaj Gaikwad (2024-03-29), Virat Kohli (2024-04-06).</p></Card></div><CodeBlock title="Run the SQL file">psql -d your_database -f backend/sql/schema-and-queries.sql</CodeBlock><p className="note">Full schema and queries: <code>backend/sql/schema-and-queries.sql</code>.</p></> }

function SectionHeading({ number, title, description }: { number: string; title: string; description: string }) { return <div className="section-heading"><span>{number}</span><div><h2>{title}</h2><p>{description}</p></div></div>; }
function Metric({ value, label }: { value: string; label: string }) { return <article className="metric"><strong>{value}</strong><span>{label}</span></article>; }
function Card({ title, children }: { title: string; children: React.ReactNode }) { return <article className="info-card"><h3>{title}</h3>{children}</article>; }
function CodeBlock({ title, children }: { title: string; children: React.ReactNode }) { return <section className="code-block"><p>{title}</p><pre>{children}</pre></section>; }
function MovieCard({ movie }: { movie: Movie }) { return <article className="movie-card"><div className="poster" aria-hidden="true"><span>{movie.genre.slice(0, 1)}</span></div><div className="movie-info"><div><p className="genre">{movie.genre}</p><h3>{movie.title}</h3></div><div className="meta"><span>{movie.year}</span><strong>★ {movie.rating.toFixed(1)}</strong></div><p className={movie.available ? "available" : "unavailable"}>{movie.available ? "Available to stream" : "Currently unavailable"}</p></div></article>; }
