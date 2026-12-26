import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Loading, ErrorAlert, SuccessAlert } from "../components/Feedback.jsx";
import { formatDate, money } from "../utils.js";

export default function EventDetails() {
  const { id } = useParams();
  const { user, token } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [qty, setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [bookError, setBookError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let ignore = false;
    api(`/events/${id}`)
      .then((res) => {
        if (!ignore) setEvent(res);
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
  }, [id, reload]);

  const book = async () => {
    setBookError("");
    setMessage("");
    setBusy(true);
    try {
      const booking = await api("/bookings", {
        method: "POST",
        token,
        body: { eventId: id, quantity: Number(qty) },
      });
      setMessage(`Booked ${booking.quantity} ticket(s) for ${money(booking.totalPrice)}. Find them in My Bookings.`);
      setReload((n) => n + 1); // refresh the tickets-left number
    } catch (err) {
      setBookError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loading text="Loading event..." />;
  if (error)
    return (
      <div className="container py-5">
        <ErrorAlert message={error} />
        <Link to="/" className="btn btn-gate">
          Back to events
        </Link>
      </div>
    );

  const past = new Date(event.date) < new Date();
  const soldOut = event.availableTickets === 0;
  const maxQty = Math.max(1, Math.min(10, event.availableTickets));

  return (
    <div className="container py-5">
      <Link to="/" className="text-secondary small">
        &larr; All events
      </Link>

      <div className="row g-4 mt-1">
        <div className="col-12 col-lg-7">
          <span className="badge text-bg-warning mb-2">{event.category}</span>
          <h1 className="mb-3">{event.title}</h1>
          <p className="text-secondary mb-1">
            <strong>Date:</strong> {formatDate(event.date)}
          </p>
          <p className="text-secondary mb-3">
            <strong>Venue:</strong> {event.venue}
          </p>
          <p>{event.description || "No description yet."}</p>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card">
            <div className="card-body">
              <h3 className="text-warning">{money(event.price)}</h3>
              <p className="text-secondary">
                {soldOut ? "Sold out" : `${event.availableTickets} of ${event.totalTickets} tickets left`}
              </p>

              <SuccessAlert message={message} />
              <ErrorAlert message={bookError} />

              {!user && (
                <Link to="/login" state={{ from: { pathname: `/events/${id}` } }} className="btn btn-gate w-100">
                  Log in to book
                </Link>
              )}

              {user?.role === "admin" && (
                <p className="text-secondary small mb-0">Admins manage events from the dashboard.</p>
              )}

              {user?.role === "customer" && (past || soldOut) && (
                <button className="btn btn-secondary w-100" disabled>
                  {past ? "Event has ended" : "Sold out"}
                </button>
              )}

              {user?.role === "customer" && !past && !soldOut && (
                <>
                  <label className="form-label" htmlFor="qty">
                    Number of tickets (max 10)
                  </label>
                  <input
                    id="qty"
                    type="number"
                    min="1"
                    max={maxQty}
                    className="form-control mb-3"
                    value={qty}
                    onChange={(e) => setQty(e.target.value)}
                  />
                  <p className="mb-3">
                    Total: <strong>{money(event.price * (Number(qty) || 0))}</strong>
                  </p>
                  <button className="btn btn-gate w-100" onClick={book} disabled={busy}>
                    {busy ? "Booking..." : "Book now"}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
