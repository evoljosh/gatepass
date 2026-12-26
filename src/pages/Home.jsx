import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { Loading, ErrorAlert, Pagination } from "../components/Feedback.jsx";
import { CATEGORIES, formatDate, money } from "../utils.js";

export default function Home() {
  const [data, setData] = useState({ events: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("date");

  // Reload events whenever the page, search, category or sort changes
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");

    const params = new URLSearchParams({ page, limit: 6, sort, upcoming: "true" });
    if (search) params.set("search", search);
    if (category) params.set("category", category);

    api(`/events?${params.toString()}`)
      .then((res) => {
        if (!ignore) setData(res);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [page, search, category, sort]);

  const onSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <>
      <section className="hero py-5">
        <div className="container text-center py-3">
          <h1 className="display-5">
            Your next night out starts at <span className="text-warning">GatePass</span>
          </h1>
          <p className="lead text-secondary mb-0">Find events across The Gambia and book your tickets in seconds.</p>
        </div>
      </section>

      <div className="container py-4">
        <form className="row g-2 mb-4" onSubmit={onSearch}>
          <div className="col-12 col-md-5">
            <input
              className="form-control"
              placeholder="Search by event or venue"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <div className="col-6 col-md-3">
            <select
              className="form-select"
              value={category}
              onChange={(e) => {
                setPage(1);
                setCategory(e.target.value);
              }}
            >
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="col-6 col-md-2">
            <select
              className="form-select"
              value={sort}
              onChange={(e) => {
                setPage(1);
                setSort(e.target.value);
              }}
            >
              <option value="date">Soonest first</option>
              <option value="-date">Latest first</option>
              <option value="price">Price: low to high</option>
              <option value="-price">Price: high to low</option>
            </select>
          </div>
          <div className="col-12 col-md-2 d-grid">
            <button className="btn btn-gate" type="submit">
              Search
            </button>
          </div>
        </form>

        <ErrorAlert message={error} />
        {loading && <Loading text="Loading events..." />}

        {!loading && !error && data.events.length === 0 && (
          <p className="text-center text-secondary py-5">No events found. Try a different search.</p>
        )}

        {!loading && (
          <div className="row g-4">
            {data.events.map((event) => (
              <div className="col-12 col-md-6 col-lg-4" key={event._id}>
                <div className="card h-100 event-card">
                  <div className="card-body d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <span className="badge text-bg-warning">{event.category}</span>
                      {event.availableTickets === 0 ? (
                        <span className="badge text-bg-danger">Sold out</span>
                      ) : (
                        <span className="badge text-bg-secondary">{event.availableTickets} left</span>
                      )}
                    </div>
                    <h5 className="card-title">{event.title}</h5>
                    <p className="card-text text-secondary small mb-1">{formatDate(event.date)}</p>
                    <p className="card-text text-secondary small">{event.venue}</p>
                    <div className="mt-auto d-flex justify-content-between align-items-center">
                      <strong className="text-warning fs-5">{money(event.price)}</strong>
                      <Link to={`/events/${event._id}`} className="btn btn-outline-warning btn-sm">
                        View &amp; Book
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <Pagination page={data.page} pages={data.pages} onChange={setPage} />
      </div>
    </>
  );
}
