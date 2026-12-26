// Small shared pieces: loading spinner, alerts, pagination.
export function Loading({ text = "Loading..." }) {
  return (
    <div className="text-center py-5">
      <div className="spinner-border text-warning" role="status" />
      <p className="mt-3 text-secondary">{text}</p>
    </div>
  );
}

export function ErrorAlert({ message }) {
  if (!message) return null;
  return (
    <div className="alert alert-danger" role="alert">
      {message}
    </div>
  );
}

export function SuccessAlert({ message }) {
  if (!message) return null;
  return (
    <div className="alert alert-success" role="alert">
      {message}
    </div>
  );
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <nav className="d-flex justify-content-center align-items-center gap-3 mt-4">
      <button className="btn btn-outline-warning btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span className="text-secondary">
        Page {page} of {pages}
      </span>
      <button className="btn btn-outline-warning btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Next
      </button>
    </nav>
  );
}
