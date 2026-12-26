import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { Loading, ErrorAlert, SuccessAlert } from "../components/Feedback.jsx";
import { formatDate, money } from "../utils.js";

export default function MyBookings() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);

  const [editingId, setEditingId] = useState(null);
  const [newQty, setNewQty] = useState(1);

  useEffect(() => {
    let ignore = false;
    api("/bookings/my", { token })
      .then((res) => {
        if (!ignore) setBookings(res);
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
  }, [token, reload]);

  const saveQty = async (id) => {
    setError("");
    setMessage("");
    try {
      await api(`/bookings/${id}`, { method: "PUT", token, body: { quantity: Number(newQty) } });
      setMessage("Booking updated.");
      setEditingId(null);
      setReload((n) => n + 1);
    } catch (err) {
      setError(err.message);
    }
  };

  const cancel = async (id) => {
    if (!window.confirm("Cancel this booking? Your tickets go back on sale.")) return;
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

  if (loading) return <Loading text="Loading your bookings..." />;

  return (
    <div className="container py-5">
      <h2 className="mb-4">My Bookings</h2>
      <ErrorAlert message={error} />
      <SuccessAlert message={message} />

      {bookings.length === 0 ? (
        <p className="text-secondary">
          You have no bookings yet. <Link to="/">Browse events</Link>
        </p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Event</th>
                <th>Date</th>
                <th>Tickets</th>
                <th>Total</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>
                    <strong>{b.event?.title}</strong>
                    <div className="small text-secondary">{b.event?.venue}</div>
                  </td>
                  <td>{b.event ? formatDate(b.event.date) : "-"}</td>
                  <td>
                    {editingId === b._id ? (
                      <input
                        type="number"
                        min="1"
                        max="10"
                        className="form-control form-control-sm"
                        style={{ width: 80 }}
                        value={newQty}
                        onChange={(e) => setNewQty(e.target.value)}
                      />
                    ) : (
                      b.quantity
                    )}
                  </td>
                  <td>{money(b.totalPrice)}</td>
                  <td className="text-end">
                    {editingId === b._id ? (
                      <>
                        <button className="btn btn-gate btn-sm me-2" onClick={() => saveQty(b._id)}>
                          Save
                        </button>
                        <button className="btn btn-outline-secondary btn-sm" onClick={() => setEditingId(null)}>
                          Close
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="btn btn-outline-warning btn-sm me-2"
                          onClick={() => {
                            setEditingId(b._id);
                            setNewQty(b.quantity);
                          }}
                        >
                          Change
                        </button>
                        <button className="btn btn-outline-danger btn-sm" onClick={() => cancel(b._id)}>
                          Cancel
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
