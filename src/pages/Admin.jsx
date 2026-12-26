import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Loading, ErrorAlert, SuccessAlert, Pagination } from "../components/Feedback.jsx";
import { CATEGORIES, formatDate, money } from "../utils.js";

/* ---------- Overview: numbers for the dashboard ---------- */
function Overview({ token }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/stats", { token })
      .then(setStats)
      .catch((err) => setError(err.message));
  }, [token]);

  if (error) return <ErrorAlert message={error} />;
  if (!stats) return <Loading text="Loading dashboard..." />;

  const cards = [
    ["Events", stats.totalEvents],
    ["Upcoming events", stats.upcomingEvents],
    ["Customers", stats.customers],
    ["Bookings", stats.totalBookings],
    ["Tickets sold", stats.ticketsSold],
    ["Revenue", money(stats.revenue)],
  ];

  return (
    <>
      <div className="row g-3 mb-4">
        {cards.map(([label, value]) => (
          <div className="col-6 col-lg-4" key={label}>
            <div className="card stat-card text-center h-100">
              <div className="card-body">
                <div className="display-6">{value}</div>
                <div className="text-secondary">{label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <h5 className="mb-3">Recent bookings</h5>
      {stats.recentBookings.length === 0 ? (
        <p className="text-secondary">No bookings yet.</p>
      ) : (
        <ul className="list-group">
          {stats.recentBookings.map((b) => (
            <li className="list-group-item d-flex justify-content-between" key={b._id}>
              <span>
                {b.user?.name} booked {b.quantity} for {b.event?.title}
              </span>
              <strong>{money(b.totalPrice)}</strong>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/* ---------- Events: create, edit, delete ---------- */
const EMPTY_FORM = {
  title: "",
  category: "Concert",
  venue: "",
  date: "",
  price: "",
  totalTickets: "",
  description: "",
};

function EventsAdmin({ token }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/events?limit=50&sort=-date")
      .then((res) => setEvents(res.events))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [reload]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const startEdit = (event) => {
    setEditingId(event._id);
    setForm({
      title: event.title,
      category: event.category,
      venue: event.venue,
      date: event.date.slice(0, 10),
      price: event.price,
      totalTickets: event.totalTickets,
      description: event.description || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);
    try {
      const payload = { ...form, price: Number(form.price), totalTickets: Number(form.totalTickets) };
      await api(editingId ? `/events/${editingId}` : "/events", {
        method: editingId ? "PUT" : "POST",
        token,
        body: payload,
      });
      setMessage(editingId ? "Event updated." : "Event created.");
      resetForm();
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (event) => {
    if (!window.confirm(`Delete "${event.title}" and all its bookings?`)) return;
    setError("");
    setMessage("");
    try {
      await api(`/events/${event._id}`, { method: "DELETE", token });
      setMessage("Event deleted.");
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <ErrorAlert message={error} />
      <SuccessAlert message={message} />

      <form className="card card-body mb-4" onSubmit={onSubmit}>
        <h5 className="mb-3">{editingId ? "Edit event" : "Add a new event"}</h5>
        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label className="form-label">Title</label>
            <input name="title" className="form-control" required value={form.title} onChange={onChange} />
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label">Venue</label>
            <input name="venue" className="form-control" required value={form.venue} onChange={onChange} />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label">Category</label>
            <select name="category" className="form-select" value={form.category} onChange={onChange}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label">Date</label>
            <input name="date" type="date" className="form-control" required value={form.date} onChange={onChange} />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label">Price (D)</label>
            <input name="price" type="number" min="0" className="form-control" required value={form.price} onChange={onChange} />
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label">Total tickets</label>
            <input
              name="totalTickets"
              type="number"
              min="1"
              className="form-control"
              required
              value={form.totalTickets}
              onChange={onChange}
            />
          </div>
          <div className="col-12">
            <label className="form-label">Description</label>
            <textarea name="description" rows="2" className="form-control" value={form.description} onChange={onChange} />
          </div>
        </div>
        <div className="mt-3">
          <button className="btn btn-gate me-2" type="submit" disabled={busy}>
            {busy ? "Saving..." : editingId ? "Save changes" : "Create event"}
          </button>
          {editingId && (
            <button className="btn btn-outline-secondary" type="button" onClick={resetForm}>
              Cancel edit
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <Loading text="Loading events..." />
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Price</th>
                <th>Sold / Total</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {events.map((e) => (
                <tr key={e._id}>
                  <td>
                    <strong>{e.title}</strong>
                    <div className="small text-secondary">{e.venue}</div>
                  </td>
                  <td>{formatDate(e.date)}</td>
                  <td>{money(e.price)}</td>
                  <td>
                    {e.totalTickets - e.availableTickets} / {e.totalTickets}
                  </td>
                  <td className="text-end">
                    <button className="btn btn-outline-warning btn-sm me-2" onClick={() => startEdit(e)}>
                      Edit
                    </button>
                    <button className="btn btn-outline-danger btn-sm" onClick={() => remove(e)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/* ---------- Bookings: everyone's bookings ---------- */
function BookingsAdmin({ token }) {
  const [data, setData] = useState({ bookings: [], page: 1, pages: 1, total: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    setLoading(true);
    api(`/bookings?page=${page}&limit=10`, { token })
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, page, reload]);

  const cancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    setError("");
    setMessage("");
    try {
      await api(`/bookings/${id}`, { method: "DELETE", token });
      setMessage("Booking cancelled.");
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <Loading text="Loading bookings..." />;

  return (
    <>
      <ErrorAlert message={error} />
      <SuccessAlert message={message} />
      {data.bookings.length === 0 ? (
        <p className="text-secondary">No bookings yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Event</th>
                <th>Tickets</th>
                <th>Total</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.bookings.map((b) => (
                <tr key={b._id}>
                  <td>
                    {b.user?.name}
                    <div className="small text-secondary">{b.user?.email}</div>
                  </td>
                  <td>{b.event?.title}</td>
                  <td>{b.quantity}</td>
                  <td>{money(b.totalPrice)}</td>
                  <td className="text-end">
                    <button className="btn btn-outline-danger btn-sm" onClick={() => cancel(b._id)}>
                      Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={data.page} pages={data.pages} onChange={setPage} />
    </>
  );
}

/* ---------- The dashboard page with 3 tabs ---------- */
export default function Admin() {
  const { token } = useAuth();
  const [tab, setTab] = useState("overview");

  return (
    <div className="container py-5">
      <h2 className="mb-4">Admin Dashboard</h2>
      <ul className="nav nav-tabs mb-4">
        {[
          ["overview", "Overview"],
          ["events", "Events"],
          ["bookings", "Bookings"],
        ].map(([key, label]) => (
          <li className="nav-item" key={key}>
            <button className={`nav-link ${tab === key ? "active" : ""}`} onClick={() => setTab(key)}>
              {label}
            </button>
          </li>
        ))}
      </ul>

      {tab === "overview" && <Overview token={token} />}
      {tab === "events" && <EventsAdmin token={token} />}
      {tab === "bookings" && <BookingsAdmin token={token} />}
    </div>
  );
}
